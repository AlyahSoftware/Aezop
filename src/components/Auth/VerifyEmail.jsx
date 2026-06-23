/* eslint-disable no-unused-vars */
import { useEffect } from 'react';
     import { useNavigate, useLocation } from 'react-router-dom';
     import { message } from 'antd';
     import { fetchUser } from '../api';

     function VerifyEmail() {
       const navigate = useNavigate();
       const location = useLocation();

       useEffect(() => {
         const verifyEmail = async () => {
           try {
             const params = new URLSearchParams(location.search);
             const id = params.get('id');
             const hash = params.get('hash');
             const error = params.get('error');
             const messageText = params.get('message');

             if (error) {
               message.error(decodeURIComponent(error));
               navigate('/login');
               return;
             }

             if (messageText) {
               message.success(decodeURIComponent(messageText));
               navigate('/login');
               return;
             }

             if (id && hash) {
               await fetch(`https://aezope.com//email/verify/${id}/${hash}`, { credentials: 'include' });
               const { user } = await fetchUser();
               message.success('Email verified successfully!');
               navigate(user.role.name === 'aezop-freelance' ? '/aezop-freelancer' : 
                       user.role.name === 'aezop-client' ? '/aezop-client' : 
                       user.role.name === 'aezop-admin' ? '/aezop-admin' : '/');
             } else {
               message.error('Invalid verification link');
               navigate('/login');
             }
           } catch (error) {
             message.error('Email verification failed. Please try again.');
             navigate('/login');
           }
         };
         verifyEmail();
       }, [location, navigate]);

       return <div>Verifying your email...</div>;
     }

     export default VerifyEmail;