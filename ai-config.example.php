<?php
/* Copy this file to ai-config.php and fill it in. ai-config.php is in .gitignore: never commit it. */
return [
    'gemini_api_key' => 'PASTE_YOUR_GEMINI_API_KEY',
    'model'          => 'gemini-2.5-flash',        // use a current Gemini model name
    'daily_limit'    => 30,                        // AI reads per person per day
    'allowed_emails' => ['you@gmail.com'],         // only these Google accounts may use the helper
    // 'usage_file'  => '/path/outside/the/web/folder/ai-usage.json',
];
