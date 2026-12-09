package llm

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"
	"unicode/utf8"

	dto "flowBoard/draw/internal/DTO"
	"flowBoard/draw/internal/helpers"
	userRepo "flowBoard/draw/internal/repository/users"
	llmService "flowBoard/draw/internal/services/llm"

	"github.com/gin-gonic/gin"
)

type LLMHandlers interface {
	ModelInvoke(c *gin.Context)
	Preview(c *gin.Context)
}

type editorAccess interface {
	CanEditDiagram(userID, diagramID uint) (bool, error)
}

type credits interface {
	UpdateUser(userID uint) (*dto.AuthUserResponse, error)
	RefundAICredit(userID uint) error
}

type generateDiagram func(context.Context, dto.LLMDiagram) (dto.LLMResponse, error)

type LLMHandlersImpl struct {
	llmService  llmService.LLMService
	userService credits
	editAccess  editorAccess
	generate    generateDiagram
}

func NewLLMHandlers(llmService llmService.LLMService, userService credits, access editorAccess, serviceURL string) LLMHandlers {
	return &LLMHandlersImpl{
		llmService:  llmService,
		userService: userService,
		editAccess:  access,
		generate: func(ctx context.Context, req dto.LLMDiagram) (dto.LLMResponse, error) {
			body, err := helpers.PostJSON(ctx, strings.TrimRight(serviceURL, "/")+"/llm-diagram", os.Getenv("LLM_SERVICE_TOKEN"), req)
			if err != nil {
				return dto.LLMResponse{}, err
			}
			return dto.ParseLLMResponse(body)
		},
	}
}

func (h *LLMHandlersImpl) ModelInvoke(c *gin.Context) { h.invoke(c, false) }
func (h *LLMHandlersImpl) Preview(c *gin.Context)     { h.invoke(c, true) }

func (h *LLMHandlersImpl) invoke(c *gin.Context, preview bool) {
	userID, ok := helpers.RequireUserID(c)
	if !ok {
		return
	}
	pathID, err := strconv.ParseUint(c.Param("userId"), 10, strconv.IntSize)
	if err != nil || uint(pathID) != userID || userID == 0 {
		c.JSON(http.StatusForbidden, gin.H{"message": "This account cannot generate diagrams for another user."})
		return
	}

	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 32*1024)
	var req dto.LLMDiagram
	if err := c.ShouldBindJSON(&req); err != nil || req.Diagram == 0 || req.Preview != preview {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid diagram generation request."})
		return
	}
	req.UserMessage = strings.TrimSpace(req.UserMessage)
	if !utf8.ValidString(req.UserMessage) || utf8.RuneCountInString(req.UserMessage) == 0 || utf8.RuneCountInString(req.UserMessage) > 4000 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Enter a prompt between 1 and 4000 characters."})
		return
	}
	canEdit, err := h.editAccess.CanEditDiagram(userID, req.Diagram)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Couldn't verify edit access."})
		return
	}
	if !canEdit {
		c.JSON(http.StatusForbidden, gin.H{"message": "You need edit access to generate a diagram."})
		return
	}

	// Reserve the credit before the provider call. The conditional database
	// update ensures simultaneous requests cannot overspend the account.
	user, err := h.userService.UpdateUser(userID)
	if errors.Is(err, userRepo.ErrNoAICredits) {
		c.JSON(http.StatusTooManyRequests, gin.H{"message": "No AI generations remaining."})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Couldn't reserve an AI generation."})
		return
	}
	completed := false
	defer func() {
		if !completed {
			if err := h.userService.RefundAICredit(userID); err != nil {
				log.Printf("could not restore failed AI generation credit for user %d", userID)
			}
		}
	}()

	diagram, err := h.generate(c.Request.Context(), req)
	if err != nil {
		if errors.Is(err, context.DeadlineExceeded) {
			c.JSON(http.StatusGatewayTimeout, gin.H{"message": "AI generation timed out. Try again."})
		} else if errors.Is(err, helpers.ErrAIServiceUnavailable) {
			c.JSON(http.StatusServiceUnavailable, gin.H{"message": "AI generation is unavailable right now. You can keep drawing or try again later."})
		} else {
			c.JSON(http.StatusBadGateway, gin.H{"message": "AI couldn't generate a valid diagram. Try a more specific prompt."})
		}
		return
	}

	if !preview {
		// The original API remains available to existing clients, but
		// authorization must still hold immediately before its legacy write.
		canEdit, err := h.editAccess.CanEditDiagram(userID, req.Diagram)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Couldn't verify edit access."})
			return
		}
		if !canEdit {
			c.JSON(http.StatusForbidden, gin.H{"message": "You no longer have edit access to this diagram."})
			return
		}
		if err := h.llmService.SaveDiagram(req.Diagram, diagram); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Couldn't save the generated diagram."})
			return
		}
	}
	completed = true
	message := "Diagram generated and saved successfully"
	if preview {
		message = "Preview generated. Your saved canvas is unchanged."
	}
	c.JSON(http.StatusOK, gin.H{"message": message, "data": diagram, "user": user, "preview": preview})
}
