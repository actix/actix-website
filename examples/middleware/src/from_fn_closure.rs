#![allow(dead_code, unused_variables)]

// <from-fn-closure>
use actix_web::{
    App,
    dev::ServiceRequest,
    middleware::{Next, from_fn},
    web,
};

#[actix_web::main]
async fn main() {
    let app = App::new()
        .wrap(from_fn(|req: ServiceRequest, next: Next<_>| async move {
            println!("Hi from start. You requested: {}", req.path());

            let res = next.call(req).await?;

            println!("Hi from response");

            Ok(res)
        }))
        .route(
            "/index.html",
            web::get().to(|| async { "Hello, middleware!" }),
        );
}
// </from-fn-closure>

#[cfg(test)]
mod tests {
    use actix_web::{http::StatusCode, test};

    use super::*;

    #[actix_web::test]
    async fn test_from_fn_closure_middleware() {
        let app = test::init_service(
            App::new()
                .wrap(from_fn(|req: ServiceRequest, next: Next<_>| async move {
                    let res = next.call(req).await?;
                    Ok(res)
                }))
                .route(
                    "/index.html",
                    web::get().to(|| async { "Hello, middleware!" }),
                ),
        )
        .await;

        let req = test::TestRequest::get().uri("/index.html").to_request();
        let resp = test::call_service(&app, req).await;

        assert_eq!(resp.status(), StatusCode::OK);
    }
}
