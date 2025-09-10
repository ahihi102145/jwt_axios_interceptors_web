import axios from 'axios'
import { toast } from 'react-toastify'
//khoi tao 1 doi tuong axios ( authorizedAxiosInstance) muc dich de custom va cau hinh chung cho du an
let authorizedAxiosInstance = axios.create()
//thoi gian cho toi da cua 1 request : 10 phút
authorizedAxiosInstance.defaults.timeout = 1000*60*10
//withCredentials: cho phép azios tự động đính kèm và  gửi cookie trong mỗi request lên FE
// (phục vụ  trường hợp nếu lưu JWT token (refresh & access)trong httpOnly cookie)
authorizedAxiosInstance.defaults.withCredentials = true

/*
cấu hình interceptor cho request (bộ đánh chặn vaog giữa request và response)
https://axios-http.com/docs/interceptors
*/
// Add a request interceptor : can thiệp vào giữa những cái request API

authorizedAxiosInstance.interceptors.request.use( (config) => {
    // Do something before request is sent
    //lấy accessToken từ localStorage và đính kèm vào header của request
    const accessToken = localStorage.getItem('accessToken')
    if ( accessToken ) {
//cần thêm tiền tố Bearer vào trước token vì cần tuân thủ theo chuẩn OAuth2 trong việc xác định token đg sử dụng
//Bearer là định nghĩa token cho việc xác thực và ủy quyền , tham khao các loại token khác : Basic token , Digest token, HOBA token, Mutual token, AWS4-HMAC-SHA256 token 
        config.headers.Authorization = `Bearer ${accessToken}`
    } 
    return config
}, ( error) => {
    // Do something with request error
    return Promise.reject(error)
    
    })

// Add a response interceptor :can thiệp vào giữa những cái response nhận về từ  API
authorizedAxiosInstance.interceptors.response.use((response) => {
    // Any status code that lie within the range of 2xx cause this function to trigger
    // mọi mã http trong khoảng 2xx đều chạy vào đây
    return response
  }, (error) => {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    // Do something with response error
    // console.log(error)
    // xử lý tập trung phần hiển thị tb lỗi về từ mọi api ở đây (clean code ở các file khác)
    //console.log(error) ra là sẽ thấy sẽ thấy cấu trúc data dẫn tới message lỗi
    // dùng toastify để hiển thị mọi mã lỗi lên màn hình - trừ 410 -GONE phục vụ việc tự động refresh token
    if ( error.response?.status !== 410 ) {
        toast.error(error.response?.data?.message || error?.message)
    }
        
    return Promise.reject(error)
  })


export default authorizedAxiosInstance
