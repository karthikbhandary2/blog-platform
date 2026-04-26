package handlers

import (
	"blog/models"
	"blog/utils"
	"net/http"
	"sync"
	"time"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

var (
	posts      = make(map[string]models.Post)
	idempKeys  = make(map[string]string)
	mu         sync.RWMutex
)

func ListPosts(c *gin.Context) {
	mu.RLock()
	defer mu.RUnlock()

	list := make([]models.Post, 0, len(posts))
	for _, p := range posts {
		list = append(list, p)
	}
	c.JSON(http.StatusOK, list)
}

func GetPost(c *gin.Context) {
	id := c.Param("id")
	mu.RLock()
	post, exists := posts[id]
	mu.RUnlock()

	if !exists {
		c.JSON(http.StatusNotFound, utils.ErrorResponse("POST_NOT_FOUND", "Post does not exist"))
		return
	}
	c.JSON(http.StatusOK, post)
}

func CreatePost(c *gin.Context) {
	key := c.GetHeader("Idempotency-Key")
	if key != "" {
		mu.RLock()
		if postID, exists := idempKeys[key]; exists {
			post := posts[postID]
			mu.RUnlock()
			c.JSON(http.StatusOK, post)
			return
		}
		mu.RUnlock()
	}

	var post models.Post
	if err := c.ShouldBindJSON(&post); err != nil {
		c.JSON(http.StatusBadRequest, utils.ErrorResponse("INVALID_INPUT", err.Error()))
		return
	}

	post.ID = uuid.New().String()
	post.CreatedAt = time.Now()

	mu.Lock()
	posts[post.ID] = post
	if key != "" {
		idempKeys[key] = post.ID
	}
	mu.Unlock()

	c.JSON(http.StatusCreated, post)
}

func UpdatePost(c *gin.Context) {
	id := c.Param("id")
	mu.RLock()
	existing, exists := posts[id]
	mu.RUnlock()

	if !exists {
		c.JSON(http.StatusNotFound, utils.ErrorResponse("POST_NOT_FOUND", "Post does not exist"))
		return
	}

	var update models.Post
	if err := c.ShouldBindJSON(&update); err != nil {
		c.JSON(http.StatusBadRequest, utils.ErrorResponse("INVALID_INPUT", err.Error()))
		return
	}

	existing.Title = update.Title
	existing.Content = update.Content

	mu.Lock()
	posts[id] = existing
	mu.Unlock()

	c.JSON(http.StatusOK, existing)
}

func DeletePost(c *gin.Context) {
	id := c.Param("id")
	mu.Lock()
	defer mu.Unlock()

	if _, exists := posts[id]; !exists {
		c.JSON(http.StatusNotFound, utils.ErrorResponse("POST_NOT_FOUND", "Post does not exist"))
		return
	}

	delete(posts, id)
	c.JSON(http.StatusNoContent, nil)
}
