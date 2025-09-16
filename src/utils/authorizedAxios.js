import axios from 'axios'
import { toast } from 'react-toastify'
import { handleLogoutAPI, refreshTokenAPI } from '~/apis'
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
//     // Do something before request is sent
//     //lấy accessToken từ localStorage và đính kèm vào header của request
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

// khởi tạo 1 cái promise rỗng để tránh việc gọi đồng thời nhiều api refresh token
//mục đihcs tạo promise để khi nhận yêu cầu refresh token đầu tiên thì hold lại việc gọi api refresh token
//cho tới khi song xuôi thì mới retry lại những api bị lỗi trước đó thay vì gọi đồng thời nhiều api refresh token với mỗi request lỗi
let refreshTokenPromise = null


// Add a response interceptor :can thiệp vào giữa những cái response nhận về từ  API
authorizedAxiosInstance.interceptors.response.use((response) => {
    // Any status code that lie within the range of 2xx cause this function to trigger
    // mọi mã http trong khoảng 2xx đều chạy vào đây
    return response
  }, (error) => {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    // Do something with response error
    // console.log(error)


    //khu vực quan trọng : xử lý tự động refresh token khi access token hết hạn

    //nếu như  nhận 401 từ be , gọi api logout luôn
    if ( error.response?.status === 401) {
        handleLogoutAPI().then( () => {
            // nếu trường hợp dùng cookies thì xóa userInfo trong localStorage
            localStorage.removeItem('userInfo')
            // cuối cùng điều hướng về trang login
            location.href = '/login'
        })
    }
    //nếu như nhận mã 410 từ BE , gọi api refresh token để lấy access token mới
    //đầu tiên lấy được request API đang bị lỗi thông qua error.config
    const originalRequest = error.config
    // console.log('originalRequest',originalRequest)
    if ( error.response?.status === 410 && !originalRequest._retry ) {
      
        if ( !refreshTokenPromise ) {
            // lấy refresh token từ localStorage (cho trường hợp localStorage)
            const refreshToken = localStorage.getItem('refreshToken')
            // gọi api refresh token để lấy access token mới
            refreshTokenPromise = refreshTokenAPI( refreshToken )
            .then( (res) => {
               // lấy và gán lại access token mới vào localStorage (cho trường hợp localStorage)
               const { accessToken } = res.data
               localStorage.setItem('accessToken', accessToken)
               authorizedAxiosInstance.defaults.headers.Authorization = `Bearer ${accessToken}` 
    
               //đồng thời lưu ý là access token cũng đã được update lại ở cookies rồi (cho trường hợp httpOnly cookies)
    
              
            })
            .catch( (err) => {
                // nếu nhận bất kỳ lỗi nào trong quá trình gọi api refresh token thì logout luôn
                handleLogoutAPI().then( () => {
                // nếu trường hợp dùng cookies thì xóa userInfo trong localStorage
                // localStorage.removeItem('userInfo')
                // cuối cùng điều hướng về trang login
                location.href = '/login'
            })
                return Promise.reject(err)
            })
            .finally( () => {
                // dù thành công hay thất bại thì cũng gán lại refreshTokenPromise về null để lần sau nếu có lỗi 401 thì lại gọi api refresh token
                refreshTokenPromise = null
            })
            
        }

        return refreshTokenPromise.then( () => {
             // bước cuối cùng : return lại axios instance để kết hợp cái  originalRequest (request ban đầu bị lỗi 401)
               return authorizedAxiosInstance(originalRequest)
        })
      
    }

     // xử lý tập trung phần hiển thị tb lỗi về từ mọi api ở đây (clean code ở các file khác)
        //console.log(error) ra là sẽ thấy sẽ thấy cấu trúc data dẫn tới message lỗi
        // dùng toastify để hiển thị mọi mã lỗi lên màn hình - trừ 410 -GONE phục vụ việc tự động refresh token
        if ( error.response?.status !== 410 ) {
            toast.error(error.response?.data?.message || error?.message)
        }
            
        return Promise.reject(error)
        // return refreshTokenPromise
    })

export default authorizedAxiosInstance
