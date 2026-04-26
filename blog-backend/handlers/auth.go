package handlers

import (
	"net/http"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func DevLogin(c *gin.Context) {
	token := uuid.New().String()
	c.JSON(http.StatusOK, gin.H{"token": token})
}
