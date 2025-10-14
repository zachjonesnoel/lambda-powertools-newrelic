import json
from datetime import datetime
from aws_lambda_powertools import Logger, Tracer, Metrics
from aws_lambda_powertools.event_handler import APIGatewayHttpResolver
from aws_lambda_powertools.utilities.typing import LambdaContext
from aws_lambda_powertools.logging import correlation_paths

# Initialize Powertools
# The New Relic Extension can read these traces and metrics automatically.
logger = Logger()
tracer = Tracer(service="demo-service")
metrics = Metrics(namespace="DemoApp")
app = APIGatewayHttpResolver()
@metrics.log_metrics(capture_cold_start_metric=True)

@app.get("/")
@tracer.capture_method
def handle_request():
    """
    Handles the API Gateway HTTP GET request.
    The @tracer.capture_method creates a subsegment that will be converted into a New Relic Span.
    """
    try:
        # Add custom metric (sent via EMF logs, collected by New Relic Extension)
        metrics.add_metric(name="ApiRequests", unit="Count", value=1)
        
        # Add annotations (converted by X-Ray and ingested by New Relic)
        tracer.put_annotation('trace_location', 'request_function')
        tracer.put_annotation('service', logger.service)
        tracer.put_annotation('handler_type', 'http_request')
        tracer.put_annotation('endpoint', '/')
        
        message = {
            'message': 'Hello from Lambda Function URL with Powertools and New Relic!',
            'timestamp': datetime.utcnow().isoformat(),
            'httpMethod': app.current_event.request_context.http.method,
            'path': app.current_event.raw_path
        }
    
        # Add structured logging (sent via logs, collected by New Relic Extension)
        logger.info("Request processed successfully", extra={
            "path": app.current_event.raw_path,
            "method": app.current_event.request_context.http.method
        })
        
        return message
    except Exception:
        # Powertools logger automatically captures the exception details
        logger.exception("Error in handle_request") 
        raise

@logger.inject_lambda_context(correlation_id_path=correlation_paths.API_GATEWAY_HTTP)
@tracer.capture_lambda_handler # Creates the root X-Ray segment/trace
@metrics.log_metrics(capture_cold_start_metric=True) # Ensures EMF metrics are logged at the end
def handler(event: dict, context: LambdaContext) -> dict:
    """
    The main Lambda handler.
    """
    try:
        # Add context annotations to the root segment (will be a New Relic Span)
        tracer.put_annotation('function_name', context.function_name)
        tracer.put_annotation('aws_request_id', context.aws_request_id)
        
        if event.get("version") == "2.0":
            logger.info("Processing Function URL request", extra={
                "path": event["rawPath"],
                "method": event["requestContext"]["http"]["method"],
            })
            return app.resolve(event, context)
        else:
            logger.warning("Unexpected event structure", extra={"event": event})
            return {
                'statusCode': 400,
                'headers': {'Content-Type': 'application/json'},
                'body': json.dumps({'message': 'Invalid event structure'})
            }
    except Exception as e:
        logger.exception("Error in handler")
        return {
            'statusCode': 500,
            'headers': {'Content-Type': 'application/json'},
            'body': json.dumps({'message': 'Internal server error', 'error': str(e)})
        }
