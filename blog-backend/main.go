package main

import (
	"blog/handlers"
	"blog/middleware"
	
	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

func main() {
	logger, _ := zap.NewProduction()
	defer logger.Sync()

	router := gin.New()
	
	router.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, Idempotency-Key")
		
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})
	
	router.Use(middleware.Logger(logger))
	router.Use(middleware.RateLimit())
	router.Use(gin.Recovery())

	router.POST("/auth/dev-login", handlers.DevLogin)

	v1 := router.Group("/api/v1")
	{
		v1.GET("/posts", handlers.ListPosts)
		v1.GET("/posts/:id", handlers.GetPost)
		v1.POST("/posts", handlers.CreatePost)
		v1.PUT("/posts/:id", handlers.UpdatePost)
		v1.DELETE("/posts/:id", handlers.DeletePost)
	}

	router.Run(":8082")
}
