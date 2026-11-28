from fastapi.responses import JSONResponse


class ApiError(Exception):
    def __init__(self, status: int, code: str, message: str):
        self.status = status
        self.code = code
        self.message = message


def error(status, code, message):
    return JSONResponse({"code": code, "message": message}, status_code=status)
