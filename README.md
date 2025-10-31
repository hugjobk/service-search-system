# Service Search System

## Installation

### For local development

```sh
# Install dependencies
pnpm install

# Create .env file
cp .env.example .env

# Run tests
npm run test

# Start server
npm run dev
```

### Using docker

```sh
docker compose up -d
```

## API list:

- **POST** `api/v1/auth/login` (Login)
- **POST** `api/v1/auth/refresh-tokens` (Refresh tokens)
- **POST** `api/v1/auth/request-reset-password` (Request password reset)
- **POST** `api/v1/auth/reset-password` (Reset password)
- **POST** `api/v1/auth/update-password` (Update password using old password)

- **POST** `api/v1/users` (Register new user)
- **GET** `api/v1/users/:id` (Get user info)

- **POST** `api/v1/user-locations` (Update user location)

- **POST** `api/v1/location-types` (Add a location type)

- **GET** `api/v1/locations` (Search nearby location)
- **POST** `api/v1/locations` (Add a location)

- **GET** `api/v1/favorite-locations` (Get user favorite locations)
- **POST** `api/v1/favorite-locations` (Add a favorite location)
- **DELETE** `api/v1/favorite-locations/:locationId` (Remove a favorite location)

## Run API examples

```sh
# First, start the server with docker, everything will be setup for you
docker compose up -d

# Login using seed user
curl --location 'http://localhost:3000/api/v1/auth/login' \
--header 'Content-Type: application/json' \
--data '{
    "username": "test",
    "password": "123456"
}'

# Query user's favorite locations
curl --location 'http://localhost:3000/api/v1/favorite-locations' \
--header 'Authorization: Bearer ${ACCESS_TOKEN}'

# Query nearby locations
curl --location 'http://localhost:3000/api/v1/locations?lng=1&lat=1&radius=100&typeId=1'

# Update user's location
curl --location 'http://localhost:3000/api/v1/user-locations' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer ${ACCESS_TOKEN}' \
--data '{
    "lng": 1,
    "lat": 1
}'

# Get user's info
curl --location 'http://localhost:3000/api/v1/users/1'

# Request to reset password in case user forgot password
# A token used to reset password will be sent to user's email
# For now, mail service is not implemented, it will only print to console
curl --location 'http://localhost:3000/api/v1/auth/request-reset-password' \
--header 'Content-Type: application/json' \
--data-raw '{
    "email": "test@example.com"
}'

# Get the token from server console ouput to reset password
curl --location 'http://localhost:3000/api/v1/auth/reset-password' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer ${RESET_TOKEN}' \
--data '{
    "newPassword": "abcdef"
}'

# Try updating your password using the new password
curl --location 'http://localhost:3000/api/v1/auth/update-password' \
--header 'Content-Type: application/json' \
--data '{
    "username": "test",
    "oldPassword": "abcdef",
    "newPassword": "123456"
}'
```

## TODO list

- Add pagination for list queries
- Add validation check for config data
- Add validation check for request data
- Add user's roles, only admin user can add a location
- Add websocket endpoint for updating user location
- Implement mail service, currently it only prints to console
- Use faster database for storing user location, e.g. Aerospike, Redis, etc.
