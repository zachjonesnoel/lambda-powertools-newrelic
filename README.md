# Lambda Function URL Demo

This project demonstrates how to create an AWS Lambda function with a Function URL using AWS CDK. The Lambda function is written in TypeScript and responds to HTTP requests with a simple JSON response.

## Prerequisites

- Node.js (v14.x or later)
- AWS CLI configured with appropriate credentials
- AWS CDK CLI installed (`npm install -g aws-cdk`)

## Project Structure

- `/lambda/index.py` - Lambda function code
- `/lib/powertools-demo-stack.ts` - CDK stack definition
- `cdk.json` - CDK app configuration

## Setting up New Relic

Before deploying, you need to set up your New Relic credentials as environment variables. These will be used by the Lambda function to send telemetry data to New Relic.

1. Set your New Relic Account ID and License Key:
   ```bash
   export nrLicenseKey=your_license_key
   export nrAccountID=your_account_id
   ```

   You can find these values in your New Relic account:
   - Account ID: Found in the URL when you log into New Relic (https://one.newrelic.com/launcher/nr1-core.home?pane=eyJuZXJkbGV0SWQiOiJucjEtY29yZS5ob21lLXNjcmVlbiJ9&account=YOUR_ACCOUNT_ID)
   - License Key: Found in New Relic One under Account Settings > API keys

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the project:
   ```bash
   npm run build
   ```

3. Deploy the stack:
   ```bash
   cdk deploy
   ```

   After deployment, the Function URL will be displayed in the outputs.

4. Test the Function:
   - Once deployed, you can test the function by sending HTTP requests to the Function URL
   - The URL will be displayed in the CDK outputs as `FunctionUrl`
   - Example using curl:
     ```bash
     curl <your-function-url>
     ```

## Clean Up

To avoid incurring charges, remember to destroy the stack when you're done:

```bash
cdk destroy
```

## Function Features

- Responds to HTTP requests with a JSON payload
- Includes timestamp, HTTP method, and path information in the response
- CORS enabled for all origins
- No authentication required (suitable for testing/demo purposes)

## Security Note

This demo uses `FunctionUrlAuthType.NONE` which means the function is publicly accessible. For production use, consider:
- Adding authentication
- Restricting CORS settings
- Implementing rate limiting
- Adding appropriate IAM permissions

## Useful Commands

* `npm run build`   compile typescript to js
* `npm run watch`   watch for changes and compile
* `npm run test`    perform the jest unit tests
* `npx cdk deploy`  deploy this stack to your default AWS account/region
* `npx cdk diff`    compare deployed stack with current state
* `npx cdk synth`   emits the synthesized CloudFormation template
