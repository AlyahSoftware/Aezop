import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import HomePage from './components/pages/HomePage';
import CategoryPage from './components/pages/CategoryPage';
import AITalentMatching from './components/pages/AITalentMatching'
import FAQ from './components/pages/FAQ';
import FinalCTA from './components/pages/FinalCTA';
import SubCategoryPage from './components/pages/SubCategoryPage';
import HelpSupport from './components/pages/HelpSupport';
import LicenseCheckForm from './components/LicenseCheckForm';
import AdminAuth from './components/Auth/AdminAuth';
import ResetPasswordModal from './components/Auth/PasswordResetModal';
import ActivityLogs from './components/Auth/ActivityLog';
import AezopFreelanceLayout from './components/Dashboards/Freelancer/profile/AezopFreelanceLayout';
import ProfileManagement from './components/Dashboards/Freelancer/profile/ProfileManagement';
import FreelancerProfile from './components/Dashboards/Freelancer/profile/FreelancerProfile';
import AezopAdminLayout from './components/Dashboards/Admin/AezopAdminLayout';
import AdminDashboard from './components/Dashboards/Admin/AdminDashboard';
import FreelancerProfileManagementForAdmin from './components/Dashboards/Admin/FreelancerProfileManagementForAdmin';
import ManageCategories from './components/Dashboards/Admin/category-management/ManageCategories';
import ManageExtras from './components/Dashboards/Admin/category-management/ManageExtras';
import ManageSkills from './components/Dashboards/Admin/category-management/ManageSkills';
import ManageTags from './components/Dashboards/Admin/category-management/ManageTags';
import ManagePackages from './components/Dashboards/Admin/package-management/ManagePackages';
import ManageRoles from './components/Dashboards/Admin/user-management/ManageRoles';
import ManageBlogPosts from "./components/Dashboards/Admin/Blog-management/ManageBlogPosts";
{/*============================ explor import  ====================== */ }
import AezopAcademy from './components/pages/Explore/AezopAcademy';
import AezopCommunity from './components/pages/Explore/AezopCommunity';
import DiscussionPage from './components/pages/Explore/DiscussionPage';
import CategoryManagement from './components/Dashboards/Admin/CommunityManagement/CategoryManagement';
import PostManagement from './components/Dashboards/Admin/CommunityManagement/PostManagement';
import EventManagement from './components/Dashboards/Admin/CommunityManagement/EventManagement';
import MemberManagement from './components/Dashboards/Admin/CommunityManagement/MemberManagement';

import CommingSoon from "./components/pages/ComingSoon";
import ManageBlogCategories from './components/Dashboards/Admin/Blog-management/ManageBlogCategories'; 
import AlyahVacancies from './components/pages/AlyahVacancies.jsx';
import FreelancerSubscription from './components/Dashboards/Freelancer/FreelancerPackages.jsx';
import AmbassadorDashboard from './components/Dashboards/Admin/Ambassador/AmbassadorDashboard';
import BackupManager from './components/Dashboards/Admin/Backup/BackupManager.jsx';
import ManageBlogTags from './components/Dashboards/Admin/Blog-management/ManageBlogTags';  
import AezopBlog from './components/pages/AezopBlog.jsx';
import BlogPost from './components/pages/BlogPost';
import AmbassadorForm from './components/pages/AmbassadorForm.jsx';
import AezopClientLayout from './components/Dashboards/Client/AezopClientLayout';
import ClientProfileManagement from './components/Dashboards/Client/Profile/ClientProfileManagement';
import ClientProfileManagementForAdmin from './components/Dashboards/Admin/ClientProfileManagementForAdmin';
import TraficAnalytics from './components/Dashboards/Admin/AezopTrafficAnalytics.jsx';
import MyJobs from './components/Dashboards/Client/jobs/MyJobs';
import AllJobs from './components/Dashboards/Client/jobs/allJobs/AllJobs';
import SimpleAllJobs from './components/Dashboards/Client/jobs/allJobs/SimpleAllJobs.jsx';
import AdminJobManagement from './components/Dashboards/Admin/job-management/AdminJobManagement';
import Proposal from './components/Dashboards/Freelancer/proposal/Proposal';
import Subscription from './components/Dashboards/Freelancer/Subscription';
import Package from './components/Dashboards/Freelancer/FreelancerPackages';
import JobApplications from './components/Dashboards/Admin/JobApplications.jsx';
import ManageFeedback from './components/Dashboards/Admin/FeedbackManagement';
{/*============================ Gigs import  ====================== */ }
import ManageGigs from './components/Dashboards/Admin/Gig-management/ManageGigs';
import ManageOrderedGigs from './components/Dashboards/Admin/Gig-management/ManageOrderedGigs';
import GigsPage from './components/pages/Gigspage';
import GigsPages from './components/pages/Gigspages';
import GigDetail from './components/pages/GigDetail';
import Events from './components/events/AezopWorkshopRegistration';
import Participants from './components/events/WorkshopRegistrationsList';
import GigManagement from './components/Dashboards/Freelancer/Gigs/GigManagement';
import OrderedGigs from './components/Dashboards/Freelancer/Gigs/OrderGigs';
import TransactionManagement from './components/Dashboards/Admin/transaction-management/TransactionManagement';
import MyProposals from './components/Dashboards/Freelancer/proposal/MyProposal';
import Messages from './components/Message'; 
{/**============================ Client Gigs import  ====================== */ }

import ClientGigManagement from './components/Dashboards/Client/Gigs/GigManagement';
import ClientOrderGigs from './components/Dashboards/Client/Gigs/OrderGigs';
import CompletedGigs from './components/Dashboards/Client/Gigs/CompletedGigs';
import SubmitPackagePage from './components/packages/SubmitPackagePage';
import ClientPackages from './components/packages/ClientPackages';
import UserManagement from './components/Dashboards/Admin/user-management/UserManagement';
import PostNotificationManagement from './components/Dashboards/Admin/user-management/PostNotificationManagement';
import CoinManagement from './components/Dashboards/Admin/CoinManagement';
import EscrowWallet from './components/Dashboards/Admin/EscrowWallet';
import GetPaid from './components/pages/GetPaid';
import ClientHiredJobs from './components/Dashboards/Client/jobs/ClientHiredJob';
import SystemParameters from './components/Dashboards/Admin/SystemParameters';
import CoinCredit from './components/pages/CoinCredit';
import BuyCoins from './components/pages/BuCoin';
import LicenseChecker from './components/LicenseCheckForm';
import PaymentMethod from './components/pages/PaymentMethod';
import AdminWithdrawManagement from './components/Dashboards/Admin/AdminWithdrawManagement';
import AdminDisputeManagement from './components/Dashboards/Admin/AdminDisputeManagement';
import MaintenanceToggle from './components/pages/MaintenanceToggle';
import SettingsManager from './components/pages/SettingManager';
import { SettingsProvider } from './context/SettingsProvider';
import ManageTransaction from './components/Dashboards/Admin/Gig-management/ManageTransaction.jsx';

// ======================== ADD THIS IMPORT ========================
import ChatBox from './components/pages/ChatBox';
import FeedbackForm from './components/pages/FeedbackForm'; 



function App() {
  return (
    <SettingsProvider>
       <Router>
      <div className="app-container">
        <main style={{ minHeight: '100vh' }}>
          <Routes>
            {/*================Public Roues ========================== */}
            <Route path="maintenance" element={<MaintenanceToggle />} />
            <Route path="/" element={<HomePage />} />
            <Route path="/license" element={<LicenseChecker />} />
            <Route path="/events" element={<Events />} />
            <Route path="/participants" element={<Participants />} />
            <Route path="/categories/:slug" element={<CategoryPage />} />
            <Route path="/subcategories/:slug" element={<SubCategoryPage />} />
            <Route path="/help-support" element={<HelpSupport />} />
            <Route path="/license-check" element={<LicenseCheckForm />} />
            <Route path="/admin-register" element={<AdminAuth />} />
            <Route path="/reset-password" element={<ResetPasswordModal />} />
            <Route path="/activity-logs" element={<ActivityLogs />} />
            <Route path="/jobs" element={<AllJobs />} />
            <Route path="/jobs/:id" element={<AllJobs />} />
            <Route path="/proposals/new" element={<Proposal />} />
            <Route path="/subscriptions" element={<Subscription />} />
            <Route path="/packages" element={<Package />} />
            <Route path="/AezopBlog" element={<AezopBlog />} />
            <Route path="/AITalentMatching" element={<AITalentMatching />} />
            <Route path="/FAQ" element={<FAQ />} />
            <Route path="/final-cta" element={<FinalCTA />} />
             {/*================Explore Routes ========================== */}
            <Route path="/Aezopcommunity" element={<AezopCommunity />} />
            <Route path="/AezopAcademy" element={<AezopAcademy />} />
          
        <Route path="/Aezop-community/discussion/:postId" element={<DiscussionPage />} /> {/* Add this route */}
      
     
            <Route path="/blog/posts/:postTitle" element={<BlogPost />} />
            <Route path="/why-aezop/coming-soon" element={<CommingSoon />} />
            <Route path="/ambassador-form" element={<AmbassadorForm />} />
            <Route path="/alyah-vacancies" element={<AlyahVacancies/>} />
                        
            {/* ==================== gigs Routes ========================== */}
            <Route path="/gigs" element={<GigsPage />} />
            <Route path="/gigspage" element={<GigsPages />} />
            <Route path="/gigs/:category/:subcategory/:slug" element={<GigDetail />} />

            {/* ==================== Admin Routes =========================*/}
            <Route path="/aezop-admin/*" element={<AezopAdminLayout />}>
              <Route index element={<AdminDashboard />} />
               <Route path="category-management" element={<CategoryManagement />} />
              <Route path="post-management" element={<PostManagement />} />
              <Route path="event-management" element={<EventManagement />} />
             <Route path="member-management" element={<MemberManagement />} />
             <Route path="feedback" element={<ManageFeedback />} />
              <Route path="freelancer-profiles" element={<FreelancerProfileManagementForAdmin />} />
              <Route path="client-profiles" element={<ClientProfileManagementForAdmin />} />
              <Route path="jobs-management" element={<AdminJobManagement />} />
              <Route path="roles" element={<ManageRoles />} />
              <Route path="categories" element={<ManageCategories />} />
              <Route path="extras" element={<ManageExtras />} />
              <Route path="packages" element={<ManagePackages />} />
              <Route path="skills" element={<ManageSkills />} />
              <Route path="tags" element={<ManageTags />} />
              <Route path="gigs" element={<ManageGigs />} />
               <Route path="OrderedGigs" element={<ManageOrderedGigs />} />
              <Route path="blog-posts" element={<ManageBlogPosts />} />
              <Route path="blog-categories" element={<ManageBlogCategories />} />
              <Route path="blog-tags" element={<ManageBlogTags />} />
              <Route path="payments" element={<TransactionManagement />} />
              <Route path="messages" element={<Messages />} /> {/* Added Messages route */}
              <Route path="users" element={<UserManagement />} />
              <Route path="post-notification-management" element={<PostNotificationManagement />} />
              <Route path="parameters" element={<SystemParameters />} />
              <Route path="payments-method" element={<PaymentMethod />} />
              <Route path="withdraw" element={<AdminWithdrawManagement />} />
              <Route path="disputes" element={<AdminDisputeManagement />} />
              <Route path="settings" element={<SettingsManager />} />
              <Route path="gig-transactions" element={<ManageTransaction />} />
              <Route path="activity-log" element={<ActivityLogs />} />
              <Route path="traffic-analytics" element={<TraficAnalytics />} />
              <Route path="ambassador-dashboard" element={<AmbassadorDashboard />} />
              <Route path="backup-manager" element={<BackupManager />} />
              <Route path="job-applications" element={<JobApplications />} />
            </Route>

            {/*=====================   Freelancer Routes =======================*/}
            <Route path="/aezop-freelancer" element={<AezopFreelanceLayout />}>
              <Route path="profile" element={<ProfileManagement />} />
              <Route path="profile/:userId" element={<FreelancerProfile />} />
              <Route path="gigs/management" element={<GigManagement />} />
              <Route path="gigs/ordered" element={<OrderedGigs />} />
              <Route path="gigs/completed" element={<CompletedGigs />} />
              <Route path="proposals/accepted" element={<MyProposals />} />
              <Route path="messages" element={<Messages />} /> {/* Added Messages route */}
              <Route path="payment" element={<GetPaid />} />
              <Route path="credit-coins" element={<CoinCredit />} />
              <Route path="buy-coins" element={<BuyCoins />} />
              <Route path="subscription" element={<FreelancerSubscription />} />
            </Route>
            {/* public profile view -non owner  */}
            <Route path="profile/:userId" element={<FreelancerProfile />} />

            {/* ======================== Client Routes ========================= */}
            <Route path="/aezop-client" element={<AezopClientLayout />}>
              <Route index element={<div />} /> {/* Renders WelcomeLandingPage via renderContent */}
              <Route path="profile" element={<ClientProfileManagement />} />
              <Route path="client-profile/:userId" element={<ClientProfileManagement />} />
              <Route path="jobs" element={<MyJobs />} />
              <Route path="all-jobs" element={<AllJobs />} />
               <Route path="hired-jobs" element={<ClientHiredJobs />} />
              <Route path="messages" element={<Messages />} /> {/* Added Messages route */}
               <Route path="gig-management" element={<ClientGigManagement />} />
               <Route path="order-gig" element={<ClientOrderGigs />} />
              <Route path="completed-gig" element={<CompletedGigs />} />
              <Route path="subscription" element={<ClientPackages />} />
              
            </Route>
            {/* public profile view -non owner  */}
            <Route path="client-profile/:userId" element={<ClientProfileManagement />} />
            <Route path="premium" element={<ClientPackages />} />
            <Route path="managesubscription" element={<Subscription />} />
            <Route path="coinmanagement" element={<CoinManagement />} />
             <Route path="escrow" element={<EscrowWallet />} />
            {/*=====================  Jobs ============================= */}
            <Route path="/freelancer" element={<AezopFreelanceLayout />}>
              <Route path="jobs/all" element={<SimpleAllJobs  />} />
              {/* <Route path="all-jobs" element={<SimpleAllJobs />} /> */}
            </Route>
            <Route path="coin-credit" element={<CoinCredit />} />
            <Route path="/buy-coins" element={<BuyCoins />} />
          </Routes>
        </main>
       
      </div>
    </Router>
   </SettingsProvider>
  );
}

export default App;