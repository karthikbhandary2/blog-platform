#!/bin/bash

echo "=== Testing Blog Platform API ==="
echo ""

BASE_URL="http://localhost:8080/api/v1"

# Test 1: Create a post with idempotency key
echo "1. Creating a post with idempotency key..."
RESPONSE=$(curl -s -X POST $BASE_URL/posts \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: test-key-123" \
  -d '{
    "title": "Test Post",
    "content": "# Hello World\n\nThis is **markdown** content!"
  }')
echo "$RESPONSE" | jq .
POST_ID=$(echo "$RESPONSE" | jq -r '.id')
echo ""

# Test 2: Retry with same idempotency key (should return same post)
echo "2. Retrying with same idempotency key (should return same post)..."
curl -s -X POST $BASE_URL/posts \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: test-key-123" \
  -d '{
    "title": "Different Title",
    "content": "Different content"
  }' | jq .
echo ""

# Test 3: List all posts
echo "3. Listing all posts..."
curl -s $BASE_URL/posts | jq .
echo ""

# Test 4: Get single post
echo "4. Getting single post..."
curl -s $BASE_URL/posts/$POST_ID | jq .
echo ""

# Test 5: Update post
echo "5. Updating post..."
curl -s -X PUT $BASE_URL/posts/$POST_ID \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "content": "## Updated Content\n\nThis has been updated!"
  }' | jq .
echo ""

# Test 6: Create another post
echo "6. Creating another post..."
curl -s -X POST $BASE_URL/posts \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: test-key-456" \
  -d '{
    "title": "Second Post",
    "content": "Another post for testing"
  }' | jq .
echo ""

# Test 7: List all posts again
echo "7. Listing all posts (should have 2)..."
curl -s $BASE_URL/posts | jq .
echo ""

# Test 8: Delete first post
echo "8. Deleting first post..."
curl -s -X DELETE $BASE_URL/posts/$POST_ID
echo "Deleted"
echo ""

# Test 9: Try to get deleted post (should return 404)
echo "9. Trying to get deleted post (should return 404)..."
curl -s $BASE_URL/posts/$POST_ID | jq .
echo ""

# Test 10: Rate limiting test
echo "10. Testing rate limiting (sending 65 requests)..."
for i in {1..65}; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" $BASE_URL/posts)
  if [ "$STATUS" == "429" ]; then
    echo "Rate limit hit at request $i (HTTP 429)"
    break
  fi
done
echo ""

echo "=== All tests completed ==="
