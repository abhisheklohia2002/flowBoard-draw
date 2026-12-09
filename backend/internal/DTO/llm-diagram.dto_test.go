package dto

import (
	"strings"
	"testing"
)

func TestParseLLMResponse(t *testing.T) {
	const good = `{"title":"Orders","description":"","entities":[{"id":"order","name":"Order","attributes":[{"name":"id","type":"uuid","primaryKey":true,"nullable":false}]}],"relationships":[]}`
	if result, err := ParseLLMResponse([]byte(good)); err != nil || result.Entities[0].ID != "order" {
		t.Fatalf("valid diagram rejected: %#v %v", result, err)
	}
	for _, malformed := range []string{
		"not json",
		strings.Replace(good, `"primaryKey":true`, `"primaryKey":false`, 1),
		strings.Replace(good, `"relationships":[]`, `"relationships":[{"from":"order","to":"missing","type":"OneToOne"}]`, 1),
		strings.Replace(good, `"relationships":[]`, `"relationships":[{"from":"order","to":"order","type":"Unknown"}]`, 1),
	} {
		if _, err := ParseLLMResponse([]byte(malformed)); err == nil {
			t.Fatal("accepted invalid diagram")
		}
	}
}
