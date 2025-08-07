# Reqline Parser

A curl-like HTTP request parser that processes custom reqline syntax and executes HTTP requests. Supports GET/POST methods with headers, query parameters, and request bodies.

## Syntax

```
HTTP [method] | URL [URL value] | HEADERS [header json value] | QUERY [query value json] | BODY [body value json]
```

## Usage

Start the server:
```bash
npm start
```

Send POST request to `/`:
```bash
curl -X POST http://localhost:3000/ \
  -H "Content-Type: application/json" \
  -d '{"reqline": "HTTP GET | URL https://dummyjson.com/quotes/3 | QUERY {\"refid\": 1920933}"}'
```

## Examples

### GET with Query
```
HTTP GET | URL https://dummyjson.com/quotes/3 | QUERY {"refid": 1920933}
```

### POST with Body
```
HTTP POST | URL https://dummyjson.com/posts/add | HEADERS {"Content-Type": "application/json"} | BODY {"title": "Test", "userId": 1}
```