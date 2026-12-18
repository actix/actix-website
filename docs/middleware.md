---
title: Middleware
description: >-
  Add middleware to Actix Web applications. Process requests and responses, configure execution
  order, and write custom middleware.
---

import CodeBlock from "@site/src/components/code_block";
import MiddlewareOnion from "@site/src/components/middleware_onion";

# Middleware

Actix Web's middleware system lets you add behavior to request and response processing. Middleware can inspect or modify incoming requests, stop request processing to return a response early, and modify outgoing responses.

For browser-facing APIs, [CORS](/docs/cors) is another common middleware concern.

Middleware is commonly used for these tasks:

- Pre-process a request
- Post-process a response
- Modify application state
- Access external services (Redis, logging, sessions)

Register middleware on an `App`, `Scope`, or `Resource` with [`wrap`][wrap].

> Actix Web includes built-in middleware such as `Logger`, `DefaultHeaders`, `Compress`, and `ErrorHandlers`.

## Execution Order (The Onion Model)

Each `.wrap()` or [`.wrap_fn()`][wrap_fn] call adds an outer layer around the middleware already registered on the **same** `App`, `Scope`, or `Resource`. The last middleware registered at each level runs first on the request and last on the response.

An incoming request passes through the `App` middleware before it reaches a matching `Scope`. The response passes through the scope middleware first, then the app middleware. Requests outside the scope skip its middleware.

In this example, `Logger` and `Auth` run for every request. Only the `/api/v2` scope uses [`DefaultHeaders`](#default-headers). It adds `api-version: 2` to the response if the handler has not already set the header.

<MiddlewareOnion />

## Writing Custom Middleware

### Function Middleware With `from_fn` (Recommended)

For most application middleware, use [`from_fn`][from_fn] with [`wrap`][wrap]. This lets you write middleware as a standard `async` function without implementing the `Transform` and `Service` traits manually.

A `from_fn` middleware function accepts a [`ServiceRequest`][servicerequest] and a [`Next`][next] service handle. Run pre-processing before calling `next.call(req).await?`, and run post-processing on the returned [`ServiceResponse`][serviceresponse]:

<CodeBlock example="middleware" file="from_fn.rs" section="from-fn" />

For short, ad-hoc middleware, pass a closure to `from_fn` directly:

<CodeBlock example="middleware" file="from_fn_closure.rs" section="from-fn-closure" />

#### Returning Early and Using Extractors

If your middleware rejects a request, return early with `Ok(req.into_response(res))` for an `HttpResponse` or `Ok(req.error_response(err))` for an error. In both cases, outer middleware receives a `ServiceResponse` that it can inspect or modify.

In this example, the middleware returns `401 Unauthorized` if the API key is missing or invalid. It uses [`BoxBody`][boxbody] so both the early response and the response from `next` have the same body type.

<CodeBlock example="middleware" file="from_fn_early_return.rs" section="from-fn-early-return" />

With `from_fn`, you can add [extractors](extractors.md) such as `web::Data` as parameters before `ServiceRequest` and `Next`. If an extractor fails, `from_fn` returns `Err` before it calls your function. If outer middleware needs to see the error response, call `req.extract().await` inside your function and return `Ok(req.error_response(err))` on failure.

Avoid extractors that consume the request body, such as `web::Json` or `web::Form`, if a downstream handler also reads the body.

### Full `Transform` and `Service` Implementation

Under the hood, a middleware is a type that implements the [`Transform`][transformtrait] trait (the middleware factory) and the [`Service`][servicetrait] trait (the per-request handler).

Use this full construction when writing reusable middleware libraries, or when you need extra customization that `from_fn` does not cover, such as:

- Storing configuration or state on a builder struct
- Running custom setup logic when the middleware wraps a service
- Controlling `poll_ready` behavior or custom response body types directly

Both `Transform::new_transform` and `Service::call` return a future, which can resolve immediately (using `std::future::ready`) or perform asynchronous work:

<CodeBlock example="middleware" file="main.rs" section="simple" />

> For small, low-level inline middleware that interacts directly with the `Service` trait, [`wrap_fn`][wrap_fn] is also available. In most cases, `from_fn` is simpler because it supports `async`/`await` directly.

### Error Propagation

Actix Web converts errors from a handler or its extractors into HTTP responses before they reach middleware. As a result, `next.call(req).await` can return `Ok(res)` even for a 4xx or 5xx response. Check `res.status()` and modify the response directly.

An inner middleware layer or custom service can return `Err(err)`. By default, propagate the error with `?`. If the error reaches the HTTP server, the server creates the response after the middleware chain finishes. To modify that response, attach a mapper with [`Error::add_response_mapper()`][add_response_mapper] and propagate the same error.

## Logging

Logging is implemented as a middleware. It is common to register a logging middleware as the first middleware for the application. Logging middleware must be registered for each application.

The `Logger` middleware uses the standard log crate to log information. You should enable logger for _actix_web_ package to see access log ([env_logger][envlogger] or similar).

### Usage

Create `Logger` middleware with the specified `format`. Default `Logger` can be created with `default` method, it uses the default format:

```ignore
  %a %t "%r" %s %b "%{Referer}i" "%{User-Agent}i" %T
```

<CodeBlock example="middleware" file="logger.rs" section="logger" />

The following is an example of the default logging format:

```log
INFO:actix_web::middleware::logger: 127.0.0.1:59934 [02/Dec/2017:00:21:43 -0800] "GET / HTTP/1.1" 302 0 "-" "curl/7.54.0" 0.000397
INFO:actix_web::middleware::logger: 127.0.0.1:59947 [02/Dec/2017:00:22:40 -0800] "GET /index.html HTTP/1.1" 200 0 "-" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.13; rv:57.0) Gecko/20100101 Firefox/57.0" 0.000646
```

### Format

- `%%` The percent sign
- `%a` Remote IP-address (IP-address of proxy if using reverse proxy)
- `%t` Time when the request was started to process
- `%P` The process ID of the child that serviced the request
- `%r` First line of request
- `%s` Response status code
- `%b` Size of response in bytes, including HTTP headers
- `%T` Time taken to serve the request, in seconds with floating fraction in .06f format
- `%D` Time taken to serve the request, in milliseconds
- `%{FOO}i` request.headers['FOO']
- `%{FOO}o` response.headers['FOO']
- `%{FOO}e` os.environ['FOO']

## Default Headers

To set default response headers, the `DefaultHeaders` middleware can be used. The _DefaultHeaders_ middleware does not set the header if response headers already contain a specified header.

<CodeBlock example="middleware" file="default_headers.rs" section="default-headers" />

## User Sessions

Actix Web provides a general solution for session management. The [**actix-session**][actixsession] middleware can use multiple backend types to store session data.

> By default, only cookie session backend is implemented. Other backend implementations can be added.

[**CookieSession**][cookiesession] uses cookies as session storage. `CookieSessionBackend` creates sessions which are limited to storing fewer than 4000 bytes of data, as the payload must fit into a single cookie. An internal server error is generated if a session contains more than 4000 bytes.

A cookie may have a security policy of _signed_ or _private_. Each has a respective `CookieSession` constructor.

A _signed_ cookie may be viewed but not modified by the client. A _private_ cookie may neither be viewed nor modified by the client.

The constructors take a key as an argument. This is the private key for cookie session - when this value is changed, all session data is lost.

In general, you create a `SessionStorage` middleware and initialize it with specific backend implementation, such as a `CookieSession`. To access session data the [`Session`][requestsession] extractor must be used. This method returns a [_Session_][sessionobj] object, which allows us to get or set session data.

> `actix_session::storage::CookieSessionStore` is available on the crate feature "cookie-session".

<CodeBlock example="middleware" file="user_sessions.rs" section="user-session" />

## Error Handlers

When the inner service returns `Ok(res)`, `ErrorHandlers` checks `res.status()` and calls the matching handler, if any. If the service returns `Err(err)`, `ErrorHandlers` propagates the error without calling a status handler.

Use `ErrorHandlers::handler()` to register a handler for a specific status code. The handler can modify or replace the response. It can return the response immediately or return a future that resolves to a response.

<CodeBlock example="middleware" file="errorhandler.rs" section="error-handler" />

[sessionobj]: https://docs.rs/actix-session/0.7/actix_session/struct.Session.html
[requestsession]: https://docs.rs/actix-session/0.7/actix_session/struct.Session.html
[cookiesession]: https://docs.rs/actix-session/0.7/actix_session/storage/struct.CookieSessionStore.html
[actixsession]: https://docs.rs/actix-session/0.7/actix_session/
[envlogger]: https://docs.rs/env_logger/*/env_logger/
[servicetrait]: https://docs.rs/actix-web/4/actix_web/dev/trait.Service.html
[transformtrait]: https://docs.rs/actix-web/4/actix_web/dev/trait.Transform.html
[wrap_fn]: https://docs.rs/actix-web/4/actix_web/struct.App.html#method.wrap_fn
[from_fn]: https://docs.rs/actix-web/4/actix_web/middleware/fn.from_fn.html
[next]: https://docs.rs/actix-web/4/actix_web/middleware/struct.Next.html
[servicerequest]: https://docs.rs/actix-web/4/actix_web/dev/struct.ServiceRequest.html
[serviceresponse]: https://docs.rs/actix-web/4/actix_web/dev/struct.ServiceResponse.html
[boxbody]: https://docs.rs/actix-web/4/actix_web/body/struct.BoxBody.html
[add_response_mapper]: https://docs.rs/actix-web/4/actix_web/error/struct.Error.html#method.add_response_mapper
[wrap]: https://docs.rs/actix-web/4/actix_web/struct.App.html#method.wrap
