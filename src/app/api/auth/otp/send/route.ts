import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "邮箱不能为空" }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "邮箱格式不正确" }, { status: 400 });
    }

    // 生成 6 位随机验证码
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // 删除该邮箱之前未使用的验证码
    await prisma.verificationToken.deleteMany({
      where: { identifier: email },
    });

    // 存储新验证码（10 分钟有效）
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: code,
        expires: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    // 生产环境应发送邮件，暂时仅输出日志
    console.log(`[OTP] 验证码 for ${email}: ${code}`);

    // 开发环境在响应中返回验证码方便调试
    const isDev = process.env.NODE_ENV === "development";

    return NextResponse.json({
      success: true,
      message: "验证码已发送",
      ...(isDev ? { code } : {}),
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "未知错误";
    console.error("[OTP] 发送验证码失败:", errorMessage);
    return NextResponse.json({ error: "验证码发送失败，请稍后重试" }, { status: 500 });
  }
}
