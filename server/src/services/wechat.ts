export async function exchangeWechatLoginCode(input: { code: string }) {
  return {
    openId: `mock_openid_${input.code.slice(-8) || "local"}`
  };
}

export async function exchangeWechatPhoneCode(input: { code: string }) {
  const digits = input.code.replace(/\D/g, "").slice(-4).padStart(4, "0");

  return {
    phone: `1380013${digits}`
  };
}
