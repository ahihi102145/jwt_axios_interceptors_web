
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Login from '~/pages/Login'
import Dashboard from '~/pages/Dashboard'

/*
- giải pháp clean code hơn cho việc bảo vệ route khỏi truy cập trái phép
+ sử dụng Outlet của react-router-dom để hiện thị các child routes bên trong component cha
+ tham khảo thêm về Outlet : https://reactrouter.com/en/main/components/outlet
+ tham khảo thêm về Protected Route : https://www.robinwieruch.de/react-router-private-routes/
*/
const ProtectedRoutes = () => {
  const user = JSON.parse(localStorage.getItem('userInfo'))
  if (!user) 
    return <Navigate to="/login" replace={true} />
  return <Outlet />
}

const UnauthorizeRoutes = () => {
  const user = JSON.parse(localStorage.getItem('userInfo'))
  if (user) 
    return <Navigate to="/dashboard" replace={true} />
  return <Outlet />
}

function App() {
  return (
    <Routes>
      <Route path='/' element={
        <Navigate to="/login" replace={true} />
      } />

     <Route element={<UnauthorizeRoutes />}> 
      {/* <Outlet/> của react-router-dom sẽ chạy vào các child route trong này */}
         <Route path='/login' element={<Login />} />

      </Route>


      <Route element={<ProtectedRoutes />}> 
      {/* <Outlet/> của react-router-dom sẽ chạy vào các child route trong này */}
        <Route path='/dashboard' element={<Dashboard />} />

      </Route>

      
    </Routes>
  )
}

export default App
