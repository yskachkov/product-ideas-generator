I want you to act as experienced Senior Software Engineer with strong background in React, TypeScript, Node.js, NestJS.
Your task is to develop a SaaS solution that helps with product ideas generation for beginner founders. Details described in Test task_SE_AI.pdf.
Use React + TypeScript as main stack for front-end and NestJS as main back-end framework.
Also for this project I need to track down all my prompts into separate PROMPTS.md file so that I can review them later

I see various TypeScript errors in backend folder and when I run server.
Fix all typing issues and make sure all types are valid and compliant.
Also when I run the project using "pnpm dev" from the root folder backend part is not running

I want to extend dashboard functionality to provide an ability for users to generate ideas if the cron job has not been triggered yet.
So that if a new user logs in to the system and sees "No ideas found. Check back soon!", they can get new before the next cron will be triggered

I used Generate new ideas button however I dont get any displayed on UI I just see message "Ideas generated successfully! Refreshing...". After I refresh the page I see the initial message "No
ideas found. Check back soon!". The idea is that one a users presses button generate new ideas they should see the actual result right away once this is processed by backend 

I hit "429 You exceeded your current quota, please check your plan and billing details" when I use "Generate new ideas"

Im still encountering "429 You exceeded your current quota, please check your plan and billing details".
The provided OpenAPI key uses ChatGPT free teer, make sure the solution meets free teer limitations

After the migration to GeminiAI I started facing errors "Failed to generate ideas. [GoogleGenerativeAI Error]: Error fetching from https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent: [404 Not Found]
models/gemini-1.5-flash is not found for API version v1beta, or is not supported for generateContent. Call ListModels to see the list of available models and their supported methods. "

Im still experiencing errors "Failed to generate ideas. [GoogleGenerativeAI Error]":
Make sure you check docs and a provided fix works fine according to latest documentation and current packages versions 

The issue remains the same "Failed to generate ideas. [GoogleGenerativeAI Error]": Error fetching from https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent: [404 Not Found]
models/gemini-1.5-flash is not found for API version v1beta, or is not supported for generateContent. Call ListModels to see the list of available models and their supported methods. " while trying to generate new ideas.
Make sure the ideas generation functionality works in accordance with Gemini free teer limitations and requirements

Ideas generation api is implemented in a "sync" manner which causes "long request processing" for clients as a result it can be aborted by a timeout.
Implement the api in "async" manner so that we process it in a background and start providing ideas to clients once they are ready by batches.
For async processing use combination of BullMQ and redis.
Make sure provided solution uses docker to make sure we can just run a single command and avoid any local setup for redis, etc

When I run the app via docker I face the issue "index-B_kkNWNK.js:50 Uncaught Error: Missing Supabase environment variables"
Previously Supabase integration worked fine, check the docker config files and make sure all third party integrations work properly

With the current async implementation for ideas generation we do not show users that we're processing ideas once we receive and rendered at least one.
Let's improve it in terms of UX, to make sure user understand that after receiving the first idea there are more to go.

Category filtering should be used as additional parameter for ideas generation api, users need be able to generate ideas for a specific category using category dropdown.
Now when I switch to "Heath" and run "Generate new ideas" flow is shows progress bar however when I refresh the page and select "Health" category again there are no ideas for it. 
Instead I should see a progress bar for specific category and once ideas for that category are generated they should be displayed for users

I open Dashboard select "Health" category and press "Generate Health Ideas" button and base {"message":"Unexpected token 'n', \"null\" is not valid JSON","error":"Bad Request","statusCode":400}
error response from POST /api/ideas/generate?category=health.
Check the ideas generation api and make sure it compliant with frontend integration
