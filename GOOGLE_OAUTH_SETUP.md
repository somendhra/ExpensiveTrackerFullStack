# Google OAuth Setup Guide

This guide will help you set up Google Sign-In for the Expense Tracker application.

## Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth client ID"
5. Configure the OAuth consent screen if prompted:
   - User Type: External (for testing) or Internal (for organization use)
   - App name: Expense Tracker
   - User support email: Your email
   - Developer contact information: Your email
   - Click "Save and Continue"
   - Add scopes (optional for basic profile): email, profile, openid
   - Click "Save and Continue"
   - Add test users if using External type
   - Click "Save and Continue"

6. Create OAuth Client ID:
   - Application type: Web application
   - Name: Expense Tracker Web Client
   - Authorized JavaScript origins:
     - `http://localhost:5173` (for development)
     - `http://127.0.0.1:5173` (for development)
     - Add your production domain when deploying
   - Authorized redirect URIs:
     - `http://localhost:5173` (for development)
     - `http://127.0.0.1:5173` (for development)
     - Add your production domain when deploying
   - Click "Create"

7. Copy the Client ID that is generated

## Step 2: Configure Frontend

1. Open `Frontend/.env` file
2. Replace `YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com` with your actual Client ID:
   ```
   VITE_GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
   ```
3. Save the file
4. Restart the development server (`npm run dev`)

## Step 3: Create Backend Endpoint

You need to create a backend endpoint to verify the Google token and create/login users.

### Add Google API Client Dependency

Add to `backend/pom.xml`:
```xml
<dependency>
    <groupId>com.google.api-client</groupId>
    <artifactId>google-api-client</artifactId>
    <version>2.0.0</version>
</dependency>
```

### Create Google Auth Endpoint

Add to `AuthController.java`:

```java
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;

import java.util.Collections;

// Add this to AuthController class:

@PostMapping("/google")
public ResponseEntity<?> authenticateWithGoogle(@RequestBody Map<String, String> request) {
    try {
        String googleToken = request.get("googleToken");
        
        // Verify the Google token
        GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                new NetHttpTransport(),
                GsonFactory.getDefaultInstance())
            .setAudience(Collections.singletonList("YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com"))
            .build();

        GoogleIdToken idToken = verifier.verify(googleToken);
        if (idToken != null) {
            GoogleIdToken.Payload payload = idToken.getPayload();
            
            // Get user info from Google
            String email = payload.getEmail();
            String name = (String) payload.get("name");
            String pictureUrl = (String) payload.get("picture");
            
            // Find or create user
            User user = userRepository.findByEmail(email)
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setEmail(email);
                    newUser.setFullName(name);
                    newUser.setUsername(email.split("@")[0]); // Use email prefix as username
                    newUser.setPassword(passwordEncoder.encode(UUID.randomUUID().toString())); // Random password
                    newUser.setRole("ROLE_USER");
                    newUser.setActive(true);
                    return userRepository.save(newUser);
                });
            
            // Generate JWT token
            String jwtToken = jwtUtil.generateToken(user.getUsername());
            
            // Create response
            Map<String, Object> response = new HashMap<>();
            response.put("token", jwtToken);
            response.put("user", user);
            
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body("Invalid Google token");
        }
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body("Google authentication failed: " + e.getMessage());
    }
}
```

### Add findByEmail to UserRepository

Add to `UserRepository.java`:
```java
Optional<User> findByEmail(String email);
```

### Add email field to User entity (if not exists)

Add to `User.java`:
```java
@Column(unique = true)
private String email;

public String getEmail() {
    return email;
}

public void setEmail(String email) {
    this.email = email;
}
```

## Step 4: Testing

1. Start the backend server
2. Start the frontend development server
3. Navigate to the login page
4. Click "Sign in with Google"
5. Select your Google account
6. You should be redirected to the dashboard

## Troubleshooting

### "Invalid Client ID" Error
- Verify the Client ID in `.env` matches the one from Google Cloud Console
- Make sure you've restarted the development server after changing `.env`

### "Unauthorized JavaScript origin" Error
- Check that `http://localhost:5173` is added to Authorized JavaScript origins in Google Cloud Console
- Try using `http://127.0.0.1:5173` instead

### Backend Token Verification Fails
- Ensure the Client ID in `AuthController.java` matches the one from Google Cloud Console
- Check that the Google API Client library is properly added to `pom.xml`
- Verify internet connection (backend needs to verify token with Google servers)

### "One Tap" Not Working
- One Tap only works on HTTPS in production
- In development, it works on localhost but may require specific browser settings
- Clear browser cookies and cache if One Tap doesn't appear

## Security Notes

1. **Never commit `.env` file**: Add it to `.gitignore`
2. **Use environment variables in production**: Set `VITE_GOOGLE_CLIENT_ID` as an environment variable
3. **Backend verification is essential**: Always verify the Google token on the backend, never trust frontend tokens
4. **Keep Client Secret secure**: Never expose the Client Secret in frontend code
5. **HTTPS in production**: Google OAuth requires HTTPS for production domains
6. **Rotate credentials periodically**: Change Client ID/Secret periodically for security

## Production Deployment

When deploying to production:

1. Add your production domain to Authorized JavaScript origins and redirect URIs in Google Cloud Console
2. Set `VITE_GOOGLE_CLIENT_ID` as an environment variable in your hosting platform
3. Update the backend `AuthController` to use the same Client ID
4. Ensure your production site uses HTTPS
5. Update OAuth consent screen with production information
6. Consider moving from "Testing" to "Published" status in OAuth consent screen

## Additional Resources

- [Google Sign-In Documentation](https://developers.google.com/identity/gsi/web/guides/overview)
- [@react-oauth/google Documentation](https://www.npmjs.com/package/@react-oauth/google)
- [Google API Client Java Documentation](https://googleapis.dev/java/google-api-client/latest/index.html)
