#![allow(dead_code, unused_variables)]

// <from-fn>
use actix_web::{
    App, Error,
    body::MessageBody,
    dev::{ServiceRequest, ServiceResponse},
    middleware::{Next, from_fn},
    web,
};

async fn my_middleware(
    req: ServiceRequest,
    next: Next<impl MessageBody>,
) -> Result<ServiceResponse<impl MessageBody>, Error> {
    // pre-processing
    println!("Hi from start. You requested: {}", req.path());

    let res = next.call(req).await?;

    // post-processing
    println!("Hi from response");

    Ok(res)
}

#[actix_web::main]
async fn main() {
    let app = App::new().wrap(from_fn(my_middleware)).route(
        "/index.html",
        web::get().to(|| async { "Hello, middleware!" }),
    );
}
// </from-fn>

#[cfg(test)]
mod tests {
    use actix_web::{http::StatusCode, test};

    use super::*;

    #[actix_web::test]
    async fn test_from_fn_middleware() {
        let app = test::init_service(App::new().wrap(from_fn(my_middleware)).route(
            "/index.html",
            web::get().to(|| async { "Hello, middleware!" }),
        ))
        .await;

        let req = test::TestRequest::get().uri("/index.html").to_request();
        let resp = test::call_service(&app, req).await;

        assert_eq!(resp.status(), StatusCode::OK);
    }
}
