<?php
// admin/includes/header.php
if (!defined('BASE_URL')) {
    require_once __DIR__ . '/../../config/config.php';
}
if (!isset($_SESSION['admin_id'])) {
    header("Location: " . BASE_URL . "admin/index.php");
    exit;
}
$current_page = basename($_SERVER['PHP_SELF']);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="theme-color" content="#2c3e50">
    <link rel="icon" type="image/png" sizes="192x192" href="<?= BASE_URL ?>assets/icons/icon-192x192.png">
    <link rel="apple-touch-icon" href="<?= BASE_URL ?>assets/icons/apple-touch-icon.png">
    <title><?= isset($page_title) ? $page_title : 'Admin Dashboard' ?></title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css">
    <style>
        html, body { max-width: 100%; overflow-x: clip; }
        .sidebar { height: 100vh; height: 100dvh; background: #2c3e50; color: white; position: fixed; width: 250px; overflow-y: auto; z-index: 1040; transition: transform 0.3s ease; padding-bottom: env(safe-area-inset-bottom, 1rem); }
        .sidebar a.nav-item { color: #bdc3c7; text-decoration: none; display: block; padding: 14px 20px; min-height: 44px; transition: 0.3s; }
        .sidebar a.nav-item:hover, .sidebar a.nav-item.active { background: #34495e; color: #f39c12; border-left: 4px solid #f39c12; }
        .sidebar-category { text-decoration: none; transition: 0.3s; min-height: 44px; }
        .sidebar-category:hover { color: #f39c12 !important; }
        .main-content { margin-left: 250px; padding: 20px; background: #f4f7f6; min-height: 100vh; min-height: 100dvh; transition: margin-left 0.3s ease; }
        
        .sidebar-overlay { display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1030; }
        .sidebar-overlay.show { display: block; }
        
        @media (max-width: 768px) {
            .sidebar { transform: translateX(-100%); max-width: 85vw; }
            .sidebar.show { transform: translateX(0); }
            .main-content { margin-left: 0; width: 100%; padding: 12px 12px calc(16px + env(safe-area-inset-bottom, 0px)); }
            .main-content .d-flex.justify-content-between { flex-wrap: wrap; gap: 0.5rem; }
            .table-responsive { -webkit-overflow-scrolling: touch; }
            .form-control, .form-select { min-height: 44px; font-size: 16px; }
            .btn:not(.btn-sm):not(.btn-close) { min-height: 42px; }
        }
    </style>
</head>
<body>

<div class="sidebar-overlay" id="sidebarOverlay"></div>

<div class="sidebar" id="sidebar">
    <div class="text-center py-4 border-bottom border-secondary position-relative">
        <h4 class="text-warning fw-bold mb-0">Admin Panel</h4>
        <small>Vishwakarma Samaj</small>
        <button class="btn btn-sm btn-outline-light d-md-none position-absolute top-0 end-0 m-2" id="sidebarCloseBtn"><i class="fa-solid fa-times"></i></button>
    </div>
    <div class="accordion accordion-flush" id="sidebarAccordion">
        <a href="<?= BASE_URL ?>admin/dashboard.php" class="nav-item <?= $current_page == 'dashboard.php' ? 'active' : '' ?>"><i class="fa-solid fa-gauge me-2"></i> Dashboard</a>
        
        <a class="sidebar-category text-uppercase text-secondary fw-bold ps-3 pt-3 pb-2 d-flex justify-content-between align-items-center" data-bs-toggle="collapse" href="#menuUsers" role="button" aria-expanded="<?= in_array($current_page, ['users.php', 'online_users.php', 'contact_messages.php', 'website_quotations.php', 'feedbacks.php']) ? 'true' : 'false' ?>" style="font-size: 0.75rem; letter-spacing: 0.05em;">
            <span>Users & Members</span> <i class="fa-solid fa-chevron-down pe-3"></i>
        </a>
        <div class="collapse <?= in_array($current_page, ['users.php', 'online_users.php', 'contact_messages.php', 'website_quotations.php', 'feedbacks.php']) ? 'show' : '' ?>" id="menuUsers" data-bs-parent="#sidebarAccordion">
            <a href="<?= BASE_URL ?>admin/users.php" class="nav-item <?= $current_page == 'users.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-users me-2"></i> Members</a>
            <a href="<?= BASE_URL ?>admin/online_users.php" class="nav-item <?= $current_page == 'online_users.php' ? 'active text-success' : 'text-success' ?> fw-bold ps-4"><i class="fa-solid fa-satellite-dish me-2 fa-fade"></i> Live Users</a>
            <a href="<?= BASE_URL ?>admin/contact_messages.php" class="nav-item <?= $current_page == 'contact_messages.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-envelope me-2"></i> Enquiries</a>
            <a href="<?= BASE_URL ?>admin/website_quotations.php" class="nav-item <?= $current_page == 'website_quotations.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-file-invoice-dollar me-2"></i> Quotations</a>
            <a href="<?= BASE_URL ?>admin/feedbacks.php" class="nav-item <?= $current_page == 'feedbacks.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-comments me-2"></i> Feedbacks</a>
        </div>
        
        <a class="sidebar-category text-uppercase text-secondary fw-bold ps-3 pt-3 pb-2 d-flex justify-content-between align-items-center" data-bs-toggle="collapse" href="#menuModules" role="button" aria-expanded="<?= in_array($current_page, ['matrimony.php']) ? 'true' : 'false' ?>" style="font-size: 0.75rem; letter-spacing: 0.05em;">
            <span>Community Modules</span> <i class="fa-solid fa-chevron-down pe-3"></i>
        </a>
        <div class="collapse <?= in_array($current_page, ['matrimony.php']) ? 'show' : '' ?>" id="menuModules" data-bs-parent="#sidebarAccordion">
            <a href="<?= BASE_URL ?>admin/matrimony.php" class="nav-item <?= $current_page == 'matrimony.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-heart me-2"></i> Matrimony</a>
            <a href="#" class="nav-item ps-4"><i class="fa-solid fa-briefcase me-2"></i> Businesses</a>
            <a href="#" class="nav-item ps-4"><i class="fa-solid fa-calendar-days me-2"></i> Events</a>
        </div>
        
        <a class="sidebar-category text-uppercase text-secondary fw-bold ps-3 pt-3 pb-2 d-flex justify-content-between align-items-center" data-bs-toggle="collapse" href="#menuMockTests" role="button" aria-expanded="<?= in_array($current_page, ['mt_categories.php', 'mt_exams.php', 'mt_subjects.php', 'mt_questions.php', 'mt_question_import.php', 'mt_mock_tests.php', 'mt_results.php', 'mt_settings.php']) ? 'true' : 'false' ?>" style="font-size: 0.75rem; letter-spacing: 0.05em;">
            <span>Mock Tests</span> <i class="fa-solid fa-chevron-down pe-3"></i>
        </a>
        <div class="collapse <?= in_array($current_page, ['mt_categories.php', 'mt_exams.php', 'mt_subjects.php', 'mt_questions.php', 'mt_question_import.php', 'mt_mock_tests.php', 'mt_results.php', 'mt_settings.php']) ? 'show' : '' ?>" id="menuMockTests" data-bs-parent="#sidebarAccordion">
            <a href="<?= BASE_URL ?>admin/mt_categories.php" class="nav-item <?= $current_page == 'mt_categories.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-list me-2"></i> Categories & Exams</a>
            <a href="<?= BASE_URL ?>admin/mt_subjects.php" class="nav-item <?= $current_page == 'mt_subjects.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-book me-2"></i> Subjects & Topics</a>
            <a href="<?= BASE_URL ?>admin/mt_questions.php" class="nav-item <?= $current_page == 'mt_questions.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-clipboard-question me-2"></i> Question Bank</a>
            <a href="<?= BASE_URL ?>admin/mt_mock_tests.php" class="nav-item <?= $current_page == 'mt_mock_tests.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-file-signature me-2"></i> Mock Tests</a>
            <a href="<?= BASE_URL ?>admin/mt_results.php" class="nav-item <?= $current_page == 'mt_results.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-chart-bar me-2"></i> Results & Reports</a>
        </div>
        
        <a class="sidebar-category text-uppercase text-secondary fw-bold ps-3 pt-3 pb-2 d-flex justify-content-between align-items-center" data-bs-toggle="collapse" href="#menuFinance" role="button" aria-expanded="<?= in_array($current_page, ['payments.php']) ? 'true' : 'false' ?>" style="font-size: 0.75rem; letter-spacing: 0.05em;">
            <span>Finance & Revenue</span> <i class="fa-solid fa-chevron-down pe-3"></i>
        </a>
        <div class="collapse <?= in_array($current_page, ['payments.php']) ? 'show' : '' ?>" id="menuFinance" data-bs-parent="#sidebarAccordion">
            <a href="<?= BASE_URL ?>admin/payments.php" class="nav-item <?= $current_page == 'payments.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-indian-rupee-sign me-2"></i> Payments</a>
        </div>
        
        <a class="sidebar-category text-uppercase text-secondary fw-bold ps-3 pt-3 pb-2 d-flex justify-content-between align-items-center" data-bs-toggle="collapse" href="#menuContent" role="button" aria-expanded="<?= in_array($current_page, ['cms.php', 'cms-edit.php', 'blogs.php', 'gallery.php', 'ui_images.php']) ? 'true' : 'false' ?>" style="font-size: 0.75rem; letter-spacing: 0.05em;">
            <span>Content Management</span> <i class="fa-solid fa-chevron-down pe-3"></i>
        </a>
        <div class="collapse <?= in_array($current_page, ['cms.php', 'cms-edit.php', 'blogs.php', 'gallery.php', 'ui_images.php']) ? 'show' : '' ?>" id="menuContent" data-bs-parent="#sidebarAccordion">
            <a href="<?= BASE_URL ?>admin/cms.php" class="nav-item <?= $current_page == 'cms.php' || $current_page == 'cms-edit.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-file-alt me-2"></i> CMS / Pages</a>
            <a href="<?= BASE_URL ?>admin/ui_images.php" class="nav-item <?= $current_page == 'ui_images.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-image text-warning me-2"></i> UI Images</a>
            <a href="<?= BASE_URL ?>admin/blogs.php" class="nav-item <?= $current_page == 'blogs.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-blog me-2"></i> Manage Blogs</a>
            <a href="<?= BASE_URL ?>admin/gallery.php" class="nav-item <?= $current_page == 'gallery.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-images me-2"></i> Manage Gallery</a>
        </div>

        <?php
        $software_pages = ['index.php', 'add.php', 'edit.php', 'delete.php', 'manage.php'];
        $is_software_section = (strpos(str_replace('\\', '/', $_SERVER['PHP_SELF'] ?? ''), '/admin/software/') !== false) && in_array($current_page, $software_pages);
        ?>
        <a class="sidebar-category text-uppercase text-secondary fw-bold ps-3 pt-3 pb-2 d-flex justify-content-between align-items-center" data-bs-toggle="collapse" href="#menuSoftware" role="button" aria-expanded="<?= $is_software_section ? 'true' : 'false' ?>" style="font-size: 0.75rem; letter-spacing: 0.05em;">
            <span>Software Management</span> <i class="fa-solid fa-chevron-down pe-3"></i>
        </a>
        <div class="collapse <?= $is_software_section ? 'show' : '' ?>" id="menuSoftware" data-bs-parent="#sidebarAccordion">
            <a href="<?= BASE_URL ?>admin/software/add.php" class="nav-item ps-4"><i class="fa-solid fa-plus me-2"></i> Add New Software</a>
            <a href="<?= BASE_URL ?>admin/software/manage.php" class="nav-item ps-4"><i class="fa-solid fa-table-list me-2"></i> Manage Software</a>
        </div>
        
        <a class="sidebar-category text-uppercase text-secondary fw-bold ps-3 pt-3 pb-2 d-flex justify-content-between align-items-center" data-bs-toggle="collapse" href="#menuSystem" role="button" aria-expanded="<?= in_array($current_page, ['activity_logs.php', 'tools.php', 'settings.php', 'admin_users.php', 'git_manager.php']) ? 'true' : 'false' ?>" style="font-size: 0.75rem; letter-spacing: 0.05em;">
            <span>System & Config</span> <i class="fa-solid fa-chevron-down pe-3"></i>
        </a>
        <div class="collapse <?= in_array($current_page, ['activity_logs.php', 'tools.php', 'settings.php', 'admin_users.php', 'git_manager.php']) ? 'show' : '' ?>" id="menuSystem" data-bs-parent="#sidebarAccordion">
            <a href="<?= BASE_URL ?>admin/git_manager.php" class="nav-item <?= $current_page == 'git_manager.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-cloud-arrow-up text-info me-2"></i> Live Deploy</a>
            <a href="<?= BASE_URL ?>admin/admin_users.php" class="nav-item <?= $current_page == 'admin_users.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-user-shield me-2"></i> Admin Staff</a>
            <a href="<?= BASE_URL ?>admin/activity_logs.php" class="nav-item <?= $current_page == 'activity_logs.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-clipboard-list me-2"></i> Activity Logs</a>
            <a href="<?= BASE_URL ?>admin/tools.php" class="nav-item <?= $current_page == 'tools.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-screwdriver-wrench me-2"></i> Advanced Tools</a>
            <a href="<?= BASE_URL ?>admin/settings.php" class="nav-item <?= $current_page == 'settings.php' ? 'active' : '' ?> ps-4"><i class="fa-solid fa-cog me-2"></i> Site Settings</a>
        </div>
        
        <?php
        $tg_pages = ['index.php','webhook_manager.php','quiz_sets.php','quiz_create.php','quiz_settings.php','quiz_share.php','quiz_live.php','quiz_history.php','quiz_results.php'];
        $in_tg = (strpos($_SERVER['PHP_SELF'], '/tg_quiz/') !== false);
        ?>
        <a class="sidebar-category text-uppercase text-secondary fw-bold ps-3 pt-3 pb-2 d-flex justify-content-between align-items-center" data-bs-toggle="collapse" href="#menuTelegramQuiz" role="button" aria-expanded="<?= $in_tg ? 'true' : 'false' ?>" style="font-size: 0.75rem; letter-spacing: 0.05em;">
            <span><i class="fa-brands fa-telegram text-info me-1"></i> Telegram Quiz</span> <i class="fa-solid fa-chevron-down pe-3"></i>
        </a>
        <div class="collapse <?= $in_tg ? 'show' : '' ?>" id="menuTelegramQuiz" data-bs-parent="#sidebarAccordion">
            <a href="<?= BASE_URL ?>admin/tg_quiz/index.php" class="nav-item <?= ($in_tg && $current_page == 'index.php') ? 'active' : '' ?> ps-4"><i class="fa-solid fa-robot me-2"></i> Bot &amp; Chat</a>
            <a href="<?= BASE_URL ?>admin/tg_quiz/webhook_manager.php" class="nav-item <?= ($in_tg && $current_page == 'webhook_manager.php') ? 'active text-primary' : '' ?> ps-4"><i class="fa-solid fa-link me-2"></i> Webhook Manager</a>
            <a href="<?= BASE_URL ?>admin/tg_quiz/quiz_sets.php" class="nav-item <?= ($in_tg && $current_page == 'quiz_sets.php') ? 'active' : '' ?> ps-4"><i class="fa-solid fa-layer-group me-2"></i> Quiz Sets</a>
            <a href="<?= BASE_URL ?>admin/tg_quiz/quiz_share.php" class="nav-item <?= ($in_tg && $current_page == 'quiz_share.php') ? 'active text-warning' : 'text-warning' ?> fw-bold ps-4"><i class="fa-solid fa-gamepad me-2"></i> Playable Quiz Sharing</a>
            <a href="<?= BASE_URL ?>admin/tg_quiz/quiz_live.php" class="nav-item <?= ($in_tg && $current_page == 'quiz_live.php') ? 'active text-success' : 'text-success' ?> fw-bold ps-4"><i class="fa-solid fa-satellite-dish me-2 fa-fade"></i> Live Monitor</a>
            <a href="<?= BASE_URL ?>admin/tg_quiz/quiz_history.php" class="nav-item <?= ($in_tg && $current_page == 'quiz_history.php') ? 'active' : '' ?> ps-4"><i class="fa-solid fa-clock-rotate-left me-2"></i> History</a>
            <a href="<?= BASE_URL ?>admin/tg_quiz/quiz_history.php" class="nav-item <?= ($in_tg && $current_page == 'quiz_results.php') ? 'active' : '' ?> ps-4"><i class="fa-solid fa-trophy me-2"></i> Results</a>
        </div>

        <div class="mt-4 border-top border-secondary opacity-50"></div>
        <a href="<?= BASE_URL ?>admin/profile.php" class="nav-item <?= $current_page == 'profile.php' ? 'active' : '' ?> mb-2"><i class="fa-solid fa-user-circle me-2"></i> My Profile</a>
        <a href="<?= BASE_URL ?>admin/logout.php" class="nav-item text-danger mb-4"><i class="fa-solid fa-sign-out-alt me-2"></i> Logout</a>
    </div>
</div>
