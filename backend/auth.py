from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
import os

SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET", "super-secret-jwt-token-with-at-least-32-characters-long")
ALGORITHM = "HS256"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token", auto_error=False)

def get_current_user(token: str = Depends(oauth2_scheme)):
    """
    Validates the Supabase JWT.
    Returns a dict with user information if valid.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_exception

    try:
        # Decode JWT using Supabase JWT secret
        payload = jwt.decode(
            token, 
            SUPABASE_JWT_SECRET, 
            algorithms=[ALGORITHM],
            options={"verify_aud": False} # Supabase uses "authenticated" role in JWT
        )
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
            
        # In a real app with Supabase RLS, passing this JWT to the database connection
        # enforces security automatically. For FastAPI local dev, we return the payload.
        return {
            "id": user_id,
            "email": payload.get("email"),
            "role": payload.get("role")
        }
    except JWTError as e:
        print(f"JWT Validation Error: {e}")
        raise credentials_exception
