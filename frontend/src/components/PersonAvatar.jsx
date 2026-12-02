import { Avatar } from '@mui/material'

// Cores terrosas para os avatares; a mesma pessoa sempre recebe a mesma cor
const AVATAR_COLORS = ['#8C6A50', '#95600F', '#556B2F', '#3F6274', '#A13A2B', '#786859']

function getInitials(name) {
  const words = name.trim().split(/\s+/)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? words[words.length - 1][0] : ''
  return (first + last).toUpperCase()
}

function getColor(name) {
  let sum = 0
  for (const char of name) sum += char.charCodeAt(0)
  return AVATAR_COLORS[sum % AVATAR_COLORS.length]
}

// Avatar com as iniciais do nome. Uso: <PersonAvatar name="Maria Clara Ferreira" />
export default function PersonAvatar({ name = '', size = 36 }) {
  return (
    <Avatar sx={{ width: size, height: size, fontSize: size * 0.4, fontWeight: 600, bgcolor: getColor(name) }}>
      {getInitials(name) || '?'}
    </Avatar>
  )
}
