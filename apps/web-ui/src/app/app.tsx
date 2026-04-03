import { Route, Routes } from 'react-router-dom';
import { ChatPage } from '../pages/ChatPage';
import { SignUpForm } from '../components/forms/SignupForm';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<ChatPage />} />
      <Route path = "/form" element = {<SignUpForm/>}/>
    </Routes>
  );
}

export default App;
