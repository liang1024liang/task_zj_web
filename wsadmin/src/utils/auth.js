import Cookies from 'js-cookie'

const TokenKey = 'Admin-Token'
const UserInfo = 'Admin'

export function getToken() {
  return Cookies.get(TokenKey)
}

export function setToken(token) {
  return Cookies.set(TokenKey, token)
}

export function getUserInfo() {
  const raw = Cookies.get(UserInfo);
  if (!raw) return '';
  try {
    return JSON.parse(raw);
  } catch (e) {
    // cookie 被写坏时不要让整个应用崩在初始化阶段
    Cookies.remove(UserInfo);
    return '';
  }
}

export function setUserInfo(info) {
  return Cookies.set(UserInfo, info)
}

export function removeToken() {
  return Cookies.remove(TokenKey)
}

export function removeUserInfo() {
  return Cookies.remove(UserInfo)
}
