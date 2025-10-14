import * as path from 'path';
import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';

export class PowertoolsDemoStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const nrLicenseKey = this.node.tryGetContext('nrLicenseKey') || 'MISSING_LICENSE_KEY';
    const nrAccountID = this.node.tryGetContext('nrAccountID') || 'MISSING_ACCOUNT_ID';

    // Create the Powertools Layer
    const powertoolsLayer = lambda.LayerVersion.fromLayerVersionArn(
      this,
      'PowertoolsLayer',
      'arn:aws:lambda:us-east-1:017000801446:layer:AWSLambdaPowertoolsPythonV3-python39-x86_64:23'
    );

    // Create the New Relic Layer
    const newRelicLayer = lambda.LayerVersion.fromLayerVersionArn(
      this,
      'NewRelicLayer',
      'arn:aws:lambda:us-east-1:451483290750:layer:NewRelicPython39:103'
    );

    // Create the Lambda function
    const handler = new lambda.Function(this, 'DemoFunction', {
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda')),
      handler: 'newrelic_lambda_wrapper.handler',
      runtime: lambda.Runtime.PYTHON_3_9,
      memorySize: 128,
      timeout: cdk.Duration.seconds(30),
      layers: [powertoolsLayer, newRelicLayer],
      environment: {
        // Enable Powertools features
        POWERTOOLS_SERVICE_NAME: 'demo-service',
        POWERTOOLS_METRICS_NAMESPACE: 'DemoApp',
        LOG_LEVEL: 'INFO',
        // New Relic configuration
        NEW_RELIC_ACCOUNT_ID: process.env.NEW_RELIC_ACCOUNT_ID || 'your_account_id',
        NEW_RELIC_LICENSE_KEY: process.env.NEW_RELIC_LICENSE_KEY || 'your_license_key',
        NEW_RELIC_LAMBDA_HANDLER: 'index.handler',
        NEW_RELIC_EXTENSION_LOG_LEVEL: "DEBUG",
        NEW_RELIC_EXTENSION_SEND_EXTENSION_LOGS: "true",
        NEW_RELIC_EXTENSION_SEND_FUNCTION_LOGS: "true",
        NEW_RELIC_EXTENSION_LOGS_ENABLED: "true",
        NEW_RELIC_COLLECT_TRACE_ID: "true",
        NEW_RELIC_DISTRIBUTED_TRACING_ENABLED: "true",
        POWERTOOLS_TRACER_CAPTURE_RESPONSE: "true",
        POWERTOOLS_TRACER_CAPTURE_ERROR: "true"
      },
      tracing: lambda.Tracing.ACTIVE,

    });

    // Add Function URL to the Lambda
    const functionUrl = handler.addFunctionUrl({
      authType: lambda.FunctionUrlAuthType.NONE, // No authentication required
      cors: {
        allowedOrigins: ['*'], // Allow requests from any origin
        allowedMethods: [lambda.HttpMethod.ALL], // Allow all HTTP methods
        allowedHeaders: ['*'], // Allow all headers
      },
    });

    // Output the Function URL
    new cdk.CfnOutput(this, 'FunctionUrl', {
      value: functionUrl.url,
      description: 'URL of the Lambda function',
    });
  }
}
