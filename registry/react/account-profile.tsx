import * as React from "react";

export interface AccountProfileProps {
  name: string;
  role?: string;
  email?: string;
  avatarUrl?: string;
  variant?: "inline" | "card";
  actions?: React.ReactNode;
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AccountProfile({
  name,
  role,
  email,
  avatarUrl,
  variant = "inline",
  actions,
  className = "",
}: AccountProfileProps) {
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  const showImage = Boolean(avatarUrl && !imgError);

  return (
    <div className={`ui-profile ${className}`.trim()} data-variant={variant}>
      <span className="ui-profile-avatar" aria-hidden="true">
        {showImage ? (
          <img src={avatarUrl} alt={name} onError={() => setImgError(true)} />
        ) : (
          getInitials(name)
        )}
      </span>
      <div className="ui-profile-info">
        <span className="ui-profile-name">{name}</span>
        {role ? <span className="ui-profile-role">{role}</span> : null}
        {email ? <span className="ui-profile-email">{email}</span> : null}
      </div>
      {actions ? <div className="ui-profile-actions">{actions}</div> : null}
    </div>
  );
}
