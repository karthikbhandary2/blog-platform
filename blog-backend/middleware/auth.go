package middleware

import (
	"context"
	"net/http"
	"strings"

	"github.com/coreos/go-oidc/v3/oidc"
	"github.com/gin-gonic/gin"
	"golang.org/x/oauth2"
	"golang.org/x/oauth2/google"
)

var (
	oauth2Config *oauth2.Config
	verifier     *oidc.IDTokenVerifier
)

func InitOAuth(clientID, clientSecret, redirectURL string) {
	provider, _ := oidc.NewProvider(context.Background(), "https://accounts.google.com")
	verifier = provider.Verifier(&oidc.Config{ClientID: clientID})
	
	oauth2Config = &oauth2.Config{
		ClientID:     clientID,
		ClientSecret: clientSecret,
		RedirectURL:  redirectURL,
		Endpoint:     google.Endpoint,
		Scopes:       []string{oidc.ScopeOpenID, "profile", "email"},
	}
}

func GetOAuthConfig() *oauth2.Config {
	return oauth2Config
}

func RequireAuth() gin.HandlerFunc {
	return func(c *gin.Context) {
		auth := c.GetHeader("Authorization")
		if auth == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			c.Abort()
			return
		}

		token := strings.TrimPrefix(auth, "Bearer ")
		idToken, err := verifier.Verify(context.Background(), token)
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid token"})
			c.Abort()
			return
		}

		var claims struct {
			Email string `json:"email"`
		}
		idToken.Claims(&claims)
		c.Set("user_email", claims.Email)
		c.Next()
	}
}
