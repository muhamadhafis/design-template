import * as React from "react";
import { Button } from "./button";
import { Card, CardBody, CardHeader, CardTitle } from "./card";
import { Checkbox } from "./checkbox";
import { Field } from "./field";
import { Input, InputEmail, InputPassword } from "./input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

export interface AuthCardProps {
  defaultMode?: "login" | "register";
  title?: string;
  subtitle?: string;
  forgotPasswordHref?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  onLogin?: (data: { email: string; password: string; remember: boolean }) => void;
  onRegister?: (data: { name: string; email: string; password: string }) => void;
  className?: string;
}

export function AuthCard({
  defaultMode = "login",
  title = "Portal Akun",
  subtitle = "Masuk atau buat akun baru untuk melanjutkan.",
  forgotPasswordHref = "#forgot-password",
  size = "md",
  onLogin,
  onRegister,
  className = "",
}: AuthCardProps) {
  const [loginEmail, setLoginEmail] = React.useState("");
  const [loginEmailValid, setLoginEmailValid] = React.useState(false);
  const [loginEmailTouched, setLoginEmailTouched] = React.useState(false);
  const [loginPassword, setLoginPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);

  const [regName, setRegName] = React.useState("");
  const [regEmail, setRegEmail] = React.useState("");
  const [regEmailValid, setRegEmailValid] = React.useState(false);
  const [regEmailTouched, setRegEmailTouched] = React.useState(false);
  const [regPassword, setRegPassword] = React.useState("");
  const [regConfirm, setRegConfirm] = React.useState("");
  const [regConfirmTouched, setRegConfirmTouched] = React.useState(false);

  const passwordsMatch = regConfirm === regPassword;

  return (
    <Card className={`ui-auth-card ${className}`.trim()}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {subtitle ? <p className="ui-auth-subtitle">{subtitle}</p> : null}
      </CardHeader>
      <CardBody>
        <Tabs defaultValue={defaultMode}>
          <TabsList>
            <TabsTrigger value="login">Masuk</TabsTrigger>
            <TabsTrigger value="register">Daftar</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form
              className="ui-auth-form"
              onSubmit={(e) => {
                e.preventDefault();
                setLoginEmailTouched(true);
                if (!loginEmailValid || !loginPassword) return;
                onLogin?.({ email: loginEmail, password: loginPassword, remember });
              }}
            >
              <Field
                label="Email"
                htmlFor="auth-login-email"
                error={loginEmailTouched && !loginEmailValid ? "Format email tidak valid." : undefined}
              >
                <InputEmail
                  id="auth-login-email"
                  size={size}
                  placeholder="nama@perusahaan.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  onBlur={() => setLoginEmailTouched(true)}
                  onValidChange={(valid) => setLoginEmailValid(valid)}
                />
              </Field>
              <Field label="Password" htmlFor="auth-login-password">
                <InputPassword
                  id="auth-login-password"
                  size={size}
                  placeholder="Masukkan password..."
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </Field>
              <div className="ui-auth-row">
                <Checkbox
                  size={size}
                  label="Ingat saya"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <a href={forgotPasswordHref} className="ui-auth-link">
                  Lupa password?
                </a>
              </div>
              <Button type="submit" size={size}>
                Masuk
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register">
            <form
              className="ui-auth-form"
              onSubmit={(e) => {
                e.preventDefault();
                setRegEmailTouched(true);
                setRegConfirmTouched(true);
                if (!regName.trim() || !regEmailValid || !regPassword || !passwordsMatch) return;
                onRegister?.({ name: regName.trim(), email: regEmail, password: regPassword });
              }}
            >
              <Field label="Nama Lengkap" htmlFor="auth-reg-name">
                <Input
                  id="auth-reg-name"
                  size={size}
                  placeholder="Budi Santoso"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                />
              </Field>
              <Field
                label="Email"
                htmlFor="auth-reg-email"
                error={regEmailTouched && !regEmailValid ? "Format email tidak valid." : undefined}
              >
                <InputEmail
                  id="auth-reg-email"
                  size={size}
                  placeholder="nama@perusahaan.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  onBlur={() => setRegEmailTouched(true)}
                  onValidChange={(valid) => setRegEmailValid(valid)}
                />
              </Field>
              <Field label="Password" htmlFor="auth-reg-password">
                <InputPassword
                  id="auth-reg-password"
                  size={size}
                  placeholder="Minimal 8 karakter..."
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                />
              </Field>
              <Field
                label="Konfirmasi Password"
                htmlFor="auth-reg-confirm"
                error={regConfirmTouched && !passwordsMatch ? "Konfirmasi password tidak cocok." : undefined}
              >
                <InputPassword
                  id="auth-reg-confirm"
                  size={size}
                  placeholder="Ulangi password..."
                  invalid={regConfirmTouched && !passwordsMatch}
                  value={regConfirm}
                  onChange={(e) => setRegConfirm(e.target.value)}
                  onBlur={() => setRegConfirmTouched(true)}
                />
              </Field>
              <Button type="submit" size={size}>
                Buat Akun
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardBody>
    </Card>
  );
}
