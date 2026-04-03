import { http } from "@/utils/http";

export type UserResult = {
  success: boolean;
  data: {
    /** 头像 */
    avatar: string;
    /** 用户名 */
    username: string;
    /** 昵称 */
    nickname: string;
    /** 当前登录用户的角色 */
    roles: Array<string>;
    /** 按钮级别权限 */
    permissions: Array<string>;
    /** `token` */
    accessToken: string;
    /** 用于调用刷新`accessToken`的接口时所需的`token` */
    refreshToken: string;
    /** `accessToken`的过期时间（格式'xxxx/xx/xx xx:xx:xx'） */
    expires: Date;
  };
};

export type RefreshTokenResult = {
  success: boolean;
  data: {
    /** `token` */
    accessToken: string;
    /** 用于调用刷新`accessToken`的接口时所需的`token` */
    refreshToken: string;
    /** `accessToken`的过期时间（格式'xxxx/xx/xx xx:xx:xx'） */
    expires: Date;
  };
};

/** 登录 — 适配 ACS 后端响应格式 { code, data: { token, user } } */
export const getLogin = (data?: object): Promise<UserResult> => {
  return http
    .request<any>("post", "/api/v1/auth/login", { data })
    .then((res: any) => {
      if (res?.code === 0 && res?.data?.token) {
        const { token, expires_in, user } = res.data;
        const expires = new Date(Date.now() + (expires_in ?? 86400) * 1000);
        return {
          success: true,
          data: {
            avatar: user?.avatar ?? "",
            username: user?.username ?? "",
            nickname: user?.nickname ?? user?.username ?? "",
            roles: user?.role ? [user.role] : ["admin"],
            permissions: user?.permissions ?? [],
            accessToken: token,
            refreshToken: token,
            expires
          }
        } as UserResult;
      }
      return { success: false, data: null } as any;
    });
};

/** 刷新`token` */
export const refreshTokenApi = (data?: object) => {
  return http.request<RefreshTokenResult>("post", "/refresh-token", { data });
};
