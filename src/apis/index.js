import authorizedAxiosInstance from '~/utils/authorizedAxios'
import { API_ROOT } from '~/utils/constants'
export const handleLogoutAPI = async () => {
    // với th01 : dùng  localStorage > chỉ cần xóa thông tin user trong localStorage phía FE là đủ
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          localStorage.removeItem('userInfo')
    
          // với th02 : dùng   Http only cookies > gọi API logout để xóa cookies phía BE
        return await authorizedAxiosInstance.delete(`${API_ROOT}/v1/users/logout`)
          
}

export const refreshTokenAPI = async ( refreshToken ) => {
    // gọi api refresh token để lấy access token mới
    return await authorizedAxiosInstance.put(`${API_ROOT}/v1/users/refresh_token`, { refreshToken })
}