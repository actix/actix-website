#![allow(dead_code, unused_variables)]

// <from-fn-early-return>
use actix_web::{
    App, Error, HttpResponse,
    body::{BoxBody, MessageBody},
    dev::{ServiceRequest, ServiceResponse},
    middleware::{Next, from_fn},
    web,
};

async fn require_api_key(
    expected_key: web::Data<String>,
    req: ServiceRequest,
    next: Next<impl MessageBody + 'static>,
) -> Result<ServiceResponse<BoxBody>, Error> {
    let authorized = req
        .headers()
        .get("x-api-key")
        .and_then(|value| value.to_str().ok())
        == Some(expected_key.as_str());

    if !authorized {
        return Ok(req.into_response(HttpResponse::Unauthorized().finish()));
    }

    let res = next.call(req).await?;

    Ok(res.map_into_boxed_body())
}

#[actix_web::main]
async fn main() {
    let app = App::new()
        .app_data(web::Data::new(String::from("secret")))
        .wrap(from_fn(require_api_key))
        .route(
            "/index.html",
            web::get().to(|| async { "Hello, middleware!" }),
        );
}
// </from-fn-early-return>

#[cfg(test)]
mod tests {
    use actix_web::{http::StatusCode, test};

    use super::*;

    #[actix_web::test]
    async fn test_require_api_key_middleware() {
        let app = test::init_service(
            App::new()
                .app_data(web::Data::new(String::from("secret")))
                .wrap(from_fn(require_api_key))
                .route(
                    "/index.html",
                    web::get().to(|| async { "Hello, middleware!" }),
                ),
        )
        .await;

        let unauthorized_req = test::TestRequest::get().uri("/index.html").to_request();
        let unauthorized_resp = test::call_service(&app, unauthorized_req).await;
        assert_eq!(unauthorized_resp.status(), StatusCode::UNAUTHORIZED);

        let authorized_req = test::TestRequest::get()
            .uri("/index.html")
            .insert_header(("x-api-key", "secret"))
            .to_request();
        let authorized_resp = test::call_service(&app, authorized_req).await;
        assert_eq!(authorized_resp.status(), StatusCode::OK);
    }
}
