package llm

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	dto "flowBoard/draw/internal/DTO"
	userRepo "flowBoard/draw/internal/repository/users"

	"github.com/gin-gonic/gin"
)

type testCredits struct{ amount, reservations, refunds int }

func (c *testCredits) UpdateUser(id uint) (*dto.AuthUserResponse, error) {
	if c.amount == 0 {
		return nil, userRepo.ErrNoAICredits
	}
	c.amount--
	c.reservations++
	return &dto.AuthUserResponse{ID: id, AiTokenValidation: c.amount}, nil
}

func (c *testCredits) RefundAICredit(_ uint) error {
	c.amount++
	c.refunds++
	return nil
}

type testEditAccess bool

func (a testEditAccess) CanEditDiagram(_, id uint) (bool, error) { return bool(a) && id == 42, nil }

type testCanvas struct{ writes int }

func (w *testCanvas) SaveDiagram(_ uint, _ dto.LLMResponse) error { w.writes++; return nil }

func newTestAPI(h *LLMHandlersImpl, authenticated bool) *gin.Engine {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	if authenticated {
		r.Use(func(c *gin.Context) { c.Set("user_id", uint(7)); c.Next() })
	}
	r.POST("/llm/:userId", h.ModelInvoke)
	r.POST("/llm/:userId/preview", h.Preview)
	return r
}

func postDiagram(r *gin.Engine, path, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodPost, path, strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w
}

func TestPreviewDoesNotWriteExistingCanvas(t *testing.T) {
	balance := &testCredits{amount: 2}
	saved := &testCanvas{}
	h := &LLMHandlersImpl{llmService: saved, userService: balance, editAccess: testEditAccess(true),
		generate: func(_ context.Context, req dto.LLMDiagram) (dto.LLMResponse, error) {
			if req.UserMessage != "orders database" || !req.Preview {
				t.Fatalf("unexpected request %#v", req)
			}
			return dto.LLMResponse{Title: "Orders"}, nil
		},
	}
	w := postDiagram(newTestAPI(h, true), "/llm/7/preview", `{"diagram":42,"preview":true,"userMessage":" orders database "}`)
	var res struct {
		Preview bool
		Data    dto.LLMResponse
		User    dto.AuthUserResponse
	}
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &res) != nil || !res.Preview || res.Data.Title != "Orders" || res.User.AiTokenValidation != 1 || saved.writes != 0 || balance.reservations != 1 || balance.refunds != 0 {
		t.Fatalf("unexpected preview: %d %s, canvas writes %d, balance %#v", w.Code, w.Body, saved.writes, balance)
	}
}

func TestAuthorizationAndExplicitPreviewAreRequiredBeforeCharging(t *testing.T) {
	const preview = `{"diagram":42,"preview":true,"userMessage":"orders"}`
	balance := &testCredits{amount: 2}
	h := &LLMHandlersImpl{userService: balance, editAccess: testEditAccess(true),
		generate: func(_ context.Context, _ dto.LLMDiagram) (dto.LLMResponse, error) {
			t.Fatal("provider called")
			return dto.LLMResponse{}, nil
		},
	}
	for _, tt := range []struct {
		auth       bool
		path, body string
		code       int
	}{
		{false, "/llm/7/preview", preview, 401},
		{true, "/llm/8/preview", preview, 403},
		{true, "/llm/7/preview", `{"diagram":4,"preview":true,"userMessage":"orders"}`, 403},
		{true, "/llm/7/preview", `{"diagram":42,"userMessage":"orders"}`, 400},
		{true, "/llm/7", preview, 400},
		{true, "/llm/7/preview", `{"diagram":42,"preview":true,"userMessage":"  "}`, 400},
		{true, "/llm/7/preview", `{"diagram":42,"preview":true,"userMessage":"` + strings.Repeat("x", 4001) + `"}`, 400},
	} {
		w := postDiagram(newTestAPI(h, tt.auth), tt.path, tt.body)
		if w.Code != tt.code {
			t.Fatalf("%s: got %d, wanted %d (%s)", tt.path, w.Code, tt.code, w.Body)
		}
	}
	if balance.reservations != 0 {
		t.Fatalf("unauthorized/invalid request reserved a credit")
	}
}

func TestRefundOnProviderFailureAndDontCallWithoutCredit(t *testing.T) {
	balance := &testCredits{}
	calls := 0
	h := &LLMHandlersImpl{userService: balance, editAccess: testEditAccess(true),
		generate: func(_ context.Context, _ dto.LLMDiagram) (dto.LLMResponse, error) {
			calls++
			return dto.LLMResponse{}, errors.New("unavailable")
		},
	}
	r := newTestAPI(h, true)
	const preview = `{"diagram":42,"preview":true,"userMessage":"orders"}`
	if w := postDiagram(r, "/llm/7/preview", preview); w.Code != 429 || calls != 0 {
		t.Fatalf("no-credit handling failed: %d, calls %d", w.Code, calls)
	}
	balance.amount = 1
	if w := postDiagram(r, "/llm/7/preview", preview); w.Code != 502 || calls != 1 || balance.amount != 1 || balance.refunds != 1 {
		t.Fatalf("refund failed: %d, calls %d, balance %#v", w.Code, calls, balance)
	}
}

func TestPreviewCallsConfiguredAIServiceWithoutSaving(t *testing.T) {
	t.Setenv("LLM_SERVICE_TOKEN", "test-service-token")
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/llm-diagram" || r.Header.Get("Authorization") != "Bearer test-service-token" {
			t.Error("missing expected upstream path or authentication")
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		var prompt dto.LLMDiagram
		if err := json.NewDecoder(r.Body).Decode(&prompt); err != nil || prompt.Diagram != 42 || prompt.UserMessage != "orders" {
			t.Error("invalid upstream request")
			http.Error(w, "invalid", http.StatusBadRequest)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"title":"Orders","description":"","entities":[{"id":"order","name":"Order","attributes":[{"name":"id","type":"uuid","primaryKey":true}]}],"relationships":[]}`))
	}))
	defer upstream.Close()
	balance := &testCredits{amount: 1}
	saved := &testCanvas{}
	h := NewLLMHandlers(saved, balance, testEditAccess(true), upstream.URL).(*LLMHandlersImpl)
	w := postDiagram(newTestAPI(h, true), "/llm/7/preview", `{"diagram":42,"preview":true,"userMessage":"orders"}`)
	if w.Code != http.StatusOK || saved.writes != 0 || balance.amount != 0 {
		t.Fatalf("preview integration failed: %d %s, writes %d, balance %#v", w.Code, w.Body, saved.writes, balance)
	}
}

func TestProviderUnavailableDoesNotChargeUser(t *testing.T) {
	t.Setenv("LLM_SERVICE_TOKEN", "test-service-token")
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		http.Error(w, "private configuration details", http.StatusServiceUnavailable)
	}))
	defer upstream.Close()
	balance := &testCredits{amount: 1}
	saved := &testCanvas{}
	h := NewLLMHandlers(saved, balance, testEditAccess(true), upstream.URL).(*LLMHandlersImpl)
	w := postDiagram(newTestAPI(h, true), "/llm/7/preview", `{"diagram":42,"preview":true,"userMessage":"orders"}`)
	if w.Code != http.StatusServiceUnavailable || !strings.Contains(w.Body.String(), "You can keep drawing") ||
		strings.Contains(w.Body.String(), "private configuration details") || saved.writes != 0 || balance.amount != 1 || balance.refunds != 1 {
		t.Fatalf("unavailable provider was not handled safely: %d %s, writes %d, balance %#v", w.Code, w.Body, saved.writes, balance)
	}
}
