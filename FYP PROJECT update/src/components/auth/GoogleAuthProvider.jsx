import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useEffect, useRef } from 'react';
import { useAuthStore } from '../../context/authStore';
import { useNavigate } from 'react-router-dom';

const GOOGLE_CLIENT_ID = '233165440744-vlqrr2se8p1hqbhq6or7jav4oi5982qh.apps.googleusercontent.com';

/**
 * Google OAuth Handler Component
 * Listens for google-login and google-signup events and triggers Google OAuth flow
 */
export function GoogleAuthHandler() {
    const { googleLogin } = useAuthStore();
    const navigate = useNavigate();
    const buttonRef = useRef(null);

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            console.log('✅ Google Sign-In Success - Credential received:', {
                hasCredential: !!credentialResponse.credential,
                credentialLength: credentialResponse.credential?.length
            });

            if (!credentialResponse.credential) {
                throw new Error('No credential received from Google');
            }

            // Send the credential (ID token) to backend for verification
            const response = await googleLogin(credentialResponse.credential);

            if (response) {
                console.log('✅ User logged in successfully:', response.email);

                // Show success message if email was sent (new user signup)
                if (response.emailSent) {
                    alert('✅ Registration successful! Notification sent to your email.');
                }

                // Navigate to dashboard based on role
                navigate('/dashboard');
            }
        } catch (error) {
            console.error('❌ Google Sign-In Error:', error);
            alert(error.message || 'Google sign-in failed. Please try again.');
        }
    };

    const handleGoogleError = () => {
        console.error('❌ Google Sign-In Failed');
        alert('Google sign-in was cancelled or failed.');
    };

    useEffect(() => {
        const handleLogin = () => {
            console.log('🔵 Google login event triggered');
            // Trigger the hidden Google button
            if (buttonRef.current) {
                const button = buttonRef.current.querySelector('div[role="button"]');
                if (button) {
                    button.click();
                } else {
                    console.warn('⚠️ Google button not found in DOM');
                }
            }
        };

        const handleSignup = () => {
            console.log('🔵 Google signup event triggered');
            // Trigger the hidden Google button
            if (buttonRef.current) {
                const button = buttonRef.current.querySelector('div[role="button"]');
                if (button) {
                    button.click();
                } else {
                    console.warn('⚠️ Google button not found in DOM');
                }
            }
        };

        window.addEventListener('google-login', handleLogin);
        window.addEventListener('google-signup', handleSignup);

        return () => {
            window.removeEventListener('google-login', handleLogin);
            window.removeEventListener('google-signup', handleSignup);
        };
    }, []);

    return (
        <div ref={buttonRef} style={{ display: 'none' }}>
            <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                useOneTap={false}
                auto_select={false}
            />
        </div>
    );
}

/**
 * Google OAuth Provider Wrapper
 * Wraps the app with Google OAuth context
 */
export function GoogleAuthProvider({ children }) {
    return (
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <GoogleAuthHandler />
            {children}
        </GoogleOAuthProvider>
    );
}

export default GoogleAuthProvider;
