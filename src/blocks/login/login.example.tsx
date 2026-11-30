import { Login } from './Login'
import { Link } from '../../components/link/Link'
import { logo } from '../example-data'

// Any address works here, and any password but "wrong".
export function Example() {
  return (
    <Login
      logo={logo}
      title="Sign in"
      lede="Welcome back. Your books are where you left them."
      forgotHref="#forgot"
      footer={<>New here? <Link href="#sign-up">Make an account</Link></>}
      onSignIn={async ({ password }) => {
        await new Promise((r) => setTimeout(r, 600))
        return password === 'wrong' ? "That email and password don't match. Try again, or reset the password." : undefined
      }}
    />
  )
}

export const usage = `import { Login } from 'rost/blocks/login/Login'

<Login
  logo={<Logo />}
  lede="Welcome back."
  forgotHref="/forgot"
  onSignIn={async ({ email, password, remember }) => {
    const ok = await signIn(email, password, remember)
    if (!ok) return "That email and password don't match."
  }}
/>`
