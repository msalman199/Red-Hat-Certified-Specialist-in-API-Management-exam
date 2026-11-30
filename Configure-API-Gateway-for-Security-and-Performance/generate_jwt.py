#!/usr/bin/env python3
import jwt
import time
import sys

def generate_jwt_token():
    # JWT payload
    payload = {
        'iss': 'jwt-key-123',  # issuer (key from Kong)
        'exp': int(time.time()) + 3600,  # expires in 1 hour
        'iat': int(time.time()),  # issued at
        'sub': 'testuser'  # subject
    }
    
    # Secret key (must match the one in Kong)
    secret = 'my-jwt-secret-key'
    
    # Generate token
    token = jwt.encode(payload, secret, algorithm='HS256')
    return token

if __name__ == "__main__":
    token = generate_jwt_token()
    print(f"JWT Token: {token}")
    print(f"\nTest command:")
    print(f'curl -i -X GET http://localhost:8000/secure/get \\')
    print(f'  -H "Host: jwt.example.com" \\')
    print(f'  -H "Authorization: Bearer {token}"')
