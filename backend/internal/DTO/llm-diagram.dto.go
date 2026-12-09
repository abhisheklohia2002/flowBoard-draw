package dto

import (
	"encoding/json"
	"errors"
	"strings"
	"unicode/utf8"
)

type LLMDiagram struct {
	UserMessage string `json:"userMessage"`
	Diagram     uint   `json:"diagram"`
	Preview     bool   `json:"preview,omitempty"`
}

type LLMResponse struct {
	Title         string         `json:"title"`
	Description   string         `json:"description"`
	Entities      []Entity       `json:"entities"`
	Relationships []Relationship `json:"relationships"`
}

type Entity struct {
	ID         string      `json:"id"`
	Name       string      `json:"name"`
	Attributes []Attribute `json:"attributes"`
}

type Attribute struct {
	Name       string `json:"name"`
	Type       string `json:"type"`
	PrimaryKey bool   `json:"primaryKey"`
	Nullable   bool   `json:"nullable"`
}

type Relationship struct {
	From  string `json:"from"`
	To    string `json:"to"`
	Type  string `json:"type"`
	Label string `json:"label"`
}

// ParseLLMResponse validates that generated output can be safely mapped to an
// editable diagram without dropping nodes or allowing unbounded payloads.
func ParseLLMResponse(body []byte) (LLMResponse, error) {
	var response LLMResponse
	if err := json.Unmarshal(body, &response); err != nil {
		return LLMResponse{}, errors.New("invalid AI diagram JSON")
	}
	if !validLabel(response.Title, 160) || utf8.RuneCountInString(response.Description) > 2000 || len(response.Entities) < 1 || len(response.Entities) > 40 || len(response.Relationships) > 120 {
		return LLMResponse{}, errors.New("AI diagram exceeded content limits")
	}
	seen := make(map[string]struct{}, len(response.Entities))
	for _, entity := range response.Entities {
		if !validLabel(entity.ID, 80) || !validLabel(entity.Name, 120) || len(entity.Attributes) > 30 {
			return LLMResponse{}, errors.New("AI diagram contains an invalid entity")
		}
		if _, duplicate := seen[entity.ID]; duplicate {
			return LLMResponse{}, errors.New("AI diagram contains duplicate entities")
		}
		seen[entity.ID] = struct{}{}
		attributes := make(map[string]struct{}, len(entity.Attributes))
		primaryKeys := 0
		for _, attr := range entity.Attributes {
			if !validLabel(attr.Name, 100) || !validLabel(attr.Type, 80) {
				return LLMResponse{}, errors.New("AI diagram contains an invalid attribute")
			}
			if _, duplicate := attributes[attr.Name]; duplicate {
				return LLMResponse{}, errors.New("AI diagram contains duplicate attributes")
			}
			attributes[attr.Name] = struct{}{}
			if attr.PrimaryKey {
				primaryKeys++
			}
		}
		if primaryKeys != 1 {
			return LLMResponse{}, errors.New("AI diagram entities must have one primary key")
		}
	}
	for _, rel := range response.Relationships {
		_, from := seen[rel.From]
		_, to := seen[rel.To]
		if !from || !to || utf8.RuneCountInString(rel.Label) > 130 {
			return LLMResponse{}, errors.New("AI diagram contains an invalid relationship")
		}
		switch rel.Type {
		case "OneToOne", "OneToMany", "ManyToOne", "ManyToMany":
		default:
			return LLMResponse{}, errors.New("AI diagram contains an unknown relationship type")
		}
	}
	if response.Relationships == nil {
		response.Relationships = []Relationship{}
	}
	return response, nil
}

func validLabel(s string, max int) bool {
	return strings.TrimSpace(s) != "" && utf8.RuneCountInString(s) <= max
}
