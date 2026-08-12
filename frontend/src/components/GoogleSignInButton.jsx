import { useEffect, useRef } from "react";

export default function GoogleSignInButton({ onCredential, text = "signin_with" }) {
    const buttonRef = useRef(null);

    useEffect(() => {
        const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
        if (!clientId || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (response) => onCredential(response.credential),
        });

        if (buttonRef.current) {
            window.google.accounts.id.renderButton(buttonRef.current, {
                theme: "outline",
                size: "large",
                width: 320,
                text,
            });
        }
    }, [onCredential, text]);

    if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return null;

    return <div ref={buttonRef} className="flex justify-center" />;
}