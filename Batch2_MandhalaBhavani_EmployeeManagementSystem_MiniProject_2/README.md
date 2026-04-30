# Employee Management System Mini Project 2

Name: Mandhala Bhavani
Batch: Batch2 - Dotnet with Python

## Project Structure

- `EMS.API`
- `EMS.Tests`
- `frontend`

## Run the API

1. Open a terminal in `EMS.API`
2. Run `dotnet restore`
3. Run `dotnet ef migrations add InitialCreate`
4. Run `dotnet ef database update`
5. Run `dotnet run`

Swagger URL: `http://localhost:5000/swagger`

## Run the Frontend

1. Open `frontend/index.html` with Live Server or a browser
2. Keep the API running on `http://localhost:5000`

## Default Accounts

- `admin / admin123`
- `viewer / viewer123`
