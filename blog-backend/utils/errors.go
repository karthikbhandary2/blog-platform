package utils

import "blog/models"

func ErrorResponse(code, message string) models.ErrorResponse {
	var resp models.ErrorResponse
	resp.Error.Code = code
	resp.Error.Message = message
	return resp
}
