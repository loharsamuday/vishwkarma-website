<?php 
$current_page = basename($_SERVER['PHP_SELF']); 
$global_settings = function_exists('getGlobalSettings') ? getGlobalSettings() : [];
function isActiveNav($page, $current_page) {
    return ($page == $current_page) ? 'active text-warning fw-bold' : '';
}
function isServicesActive($current_page) {
    $services = ['community-directory.php', 'business-directory.php', 'jobs.php', 'education.php', 'blood-bank.php', 'web-services.php', 'download-software.php', 'video-downloader.php', 'dashboard.html'];
    return in_array($current_page, $services) ? 'active text-warning fw-bold' : '';
}
function isMockTestsActive($current_page) {
    $mock_pages = ['mock-tests.php', 'mock-test-detail.php', 'mock-test-interface.php', 'mt-result.php'];
    return in_array($current_page, $mock_pages, true) ? 'active text-warning fw-bold' : '';
}

$nav_user_pic = '';
$notifications = [];
$total_unread = 0;
$nav_role_id = 0;
if (isset($_SESSION['user_id']) && isset($pdo)) {
    try {
        $nav_pic_stmt = $pdo->prepare("SELECT profile_pic FROM member_profiles WHERE user_id = ?");
        $nav_pic_stmt->execute([$_SESSION['user_id']]);
        $nav_prof = $nav_pic_stmt->fetch();
        $nav_user_pic = ($nav_prof && $nav_prof['profile_pic']) ? BASE_URL . "uploads/profile/" . $nav_prof['profile_pic'] : "https://placehold.co/30x30/f39c12/white?text=" . strtoupper(substr($_SESSION['first_name'] ?? 'U', 0, 1));

        $notifications = function_exists('getUnreadNotifications') ? getUnreadNotifications($_SESSION['user_id']) : [];
        foreach ($notifications as $n) {
            $total_unread += (int)($n['unread_count'] ?? 0);
        }

        $nav_role_stmt = $pdo->prepare("SELECT role_id FROM users WHERE id = ?");
        $nav_role_stmt->execute([$_SESSION['user_id']]);
        $nav_role_id = (int)$nav_role_stmt->fetchColumn();
    } catch (\Throwable $e) {
        $nav_user_pic = "https://placehold.co/30x30/f39c12/white?text=" . strtoupper(substr($_SESSION['first_name'] ?? 'U', 0, 1));
    }
}
?>
<!-- Fraud Alert Banner -->
<div class="bg-danger text-white py-0 w-100" style="font-size: 0.8rem; line-height: 1.2;">
    <div class="container-fluid px-0">
        <div class="fraud-ticker" role="region" aria-label="Fraud alert">
            <div class="fraud-ticker-track">
                <span>
                    <strong>⚠️ FRAUD ALERT:</strong> Please beware of fake profiles or individuals asking for money. The website owner/management is <strong>NOT RESPONSIBLE</strong> for any fraud, financial loss, or damages. <a href="<?= BASE_URL ?>fraud-alert.php" class="text-warning text-decoration-underline fw-bold ms-2">Click here to read our full disclaimer.</a>
                </span>
                <span class="fraud-ticker-clone" aria-hidden="true">
                    <strong>⚠️ FRAUD ALERT:</strong> Please beware of fake profiles or individuals asking for money. The website owner/management is <strong>NOT RESPONSIBLE</strong> for any fraud, financial loss, or damages. <span class="text-warning text-decoration-underline fw-bold ms-2">Click here to read our full disclaimer.</span>
                </span>
            </div>
        </div>
    </div>
</div>
<!-- Navbar -->
<div class="site-utility-bar d-none d-md-block">
  <div class="container d-flex justify-content-between align-items-center">
    <span><i class="fa-solid fa-sparkles me-2"></i>A trusted digital home for the Vishwakarma community</span>
    <div class="d-flex align-items-center gap-4">
      <a href="<?= BASE_URL ?>contact.php"><i class="fa-regular fa-envelope me-2"></i>Support</a>
      <a href="<?= BASE_URL ?>business-directory.php"><i class="fa-solid fa-store me-2"></i>Explore businesses</a>
    </div>
  </div>
</div>
<nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top site-navbar">
  <div class="container">
    <a class="navbar-brand text-warning fw-bold me-lg-4 d-flex align-items-center" href="<?= BASE_URL ?>">
        <?php if(!empty($global_settings['logo_image'])): ?>
            <img src="<?= BASE_URL ?>uploads/banners/<?= htmlspecialchars($global_settings['logo_image']) ?>" alt="Logo" class="d-inline-block align-text-top me-2" style="max-height: 40px; border-radius: 5px;">
        <?php else: ?>
            <img src="https://placehold.co/40x40/orange/white?text=V" alt="Logo" class="d-inline-block align-text-top me-2" style="border-radius: 5px;">
            <?= SITE_NAME ?>
        <?php endif; ?>
    </a>
    <div class="mobile-header-actions d-lg-none ms-auto">
      <?php if(isset($_SESSION['user_id'])): ?>
        <a href="<?= BASE_URL ?>discussion.php" class="mobile-icon-btn" aria-label="Messages &amp; Notifications">
          <i class="fa-solid fa-bell"></i>
          <?php if($total_unread > 0): ?>
            <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size: 0.6rem;"><?= $total_unread ?></span>
          <?php endif; ?>
        </a>
      <?php endif; ?>
      <button class="navbar-toggler mobile-nav-toggle" type="button" id="mobileMenuToggle" aria-controls="mobileNavDrawer" aria-expanded="false" aria-label="Open navigation menu">
        <span class="navbar-toggler-icon"></span>
      </button>
    </div>
    
    <div class="collapse navbar-collapse d-none d-lg-flex" id="navbarNav">
      <ul class="navbar-nav ms-auto align-items-lg-center">
        <li class="nav-item">
          <a class="nav-link <?= isActiveNav('index.php', $current_page) ?>" href="<?= BASE_URL ?>">Home</a>
        </li>
        <li class="nav-item">
          <a class="nav-link text-nowrap <?= isActiveNav('about.php', $current_page) ?>" href="<?= BASE_URL ?>about.php">About Samaj</a>
        </li>
        <li class="nav-item">
          <a class="nav-link text-nowrap <?= ($current_page == 'matrimony.php') ? 'active text-danger fw-bold text-decoration-underline' : 'text-danger fw-semibold' ?>" href="<?= BASE_URL ?>matrimony.php">Matrimony <i class="fa-solid fa-heart"></i></a>
        </li>
        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle text-nowrap <?= isMockTestsActive($current_page) ?> text-primary fw-bold" href="#" id="mockTestsDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
            Mock Tests <i class="fa-solid fa-graduation-cap"></i>
          </a>
          <ul class="dropdown-menu" aria-labelledby="mockTestsDropdown">
            <li><a class="dropdown-item <?= isMockTestsActive($current_page) ? 'fw-bold text-primary' : '' ?>" href="<?= BASE_URL ?>mock-tests.php"><i class="fa-solid fa-graduation-cap text-primary me-2" aria-hidden="true"></i>Online Mock Tests</a></li>
            <li><a class="dropdown-item" href="<?= BASE_URL ?>english-learning/" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-book-open text-success me-2" aria-hidden="true"></i>English Stories &amp; Learning</a></li>
          </ul>
        </li>
        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle <?= isServicesActive($current_page) ?>" href="#" id="servicesDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
            Services
          </a>
          <ul class="dropdown-menu" aria-labelledby="servicesDropdown">
            <li><a class="dropdown-item" href="<?= BASE_URL ?>community-directory.php">Community Directory</a></li>
            <li><a class="dropdown-item" href="<?= BASE_URL ?>business-directory.php">Business Directory</a></li>
            <li><a class="dropdown-item fw-bold text-primary" href="<?= BASE_URL ?>web-services.php">IT & Web Services <span class="badge bg-danger ms-1">New</span></a></li>
            <li><a class="dropdown-item" href="<?= BASE_URL ?>jobs.php">Jobs</a></li>
            <li><a class="dropdown-item" href="<?= BASE_URL ?>education.php">Education & Scholarships</a></li>
            <li><a class="dropdown-item" href="<?= BASE_URL ?>blood-bank.php">Blood Bank</a></li>
            <li><a class="dropdown-item" href="<?= BASE_URL ?>download-software.php">Download Software</a></li>
            <li><a class="dropdown-item" href="<?= BASE_URL ?>video_tool/professional-video-studio/dashboard.html"><i class="fa-solid fa-video me-1" aria-hidden="true"></i> Video Tool</a></li>
            <li><a class="dropdown-item <?= isActiveNav('video-downloader.php', $current_page) ?>" href="<?= BASE_URL ?>video-downloader.php"><i class="fa-solid fa-cloud-arrow-down me-1" aria-hidden="true"></i> Video Downloader</a></li>
          </ul>
        </li>
        <li class="nav-item">
          <a class="nav-link <?= isActiveNav('events.php', $current_page) ?>" href="<?= BASE_URL ?>events.php">Events</a>
        </li>
        <li class="nav-item">
          <a class="nav-link <?= isActiveNav('blogs.php', $current_page) ?>" href="<?= BASE_URL ?>blogs.php">Blogs</a>
        </li>
        <li class="nav-item">
          <a class="nav-link <?= isActiveNav('gallery.php', $current_page) ?>" href="<?= BASE_URL ?>gallery.php">Gallery</a>
        </li>
        <li class="nav-item">
          <a class="nav-link text-nowrap <?= isActiveNav('contact.php', $current_page) ?>" href="<?= BASE_URL ?>contact.php">Contact Us</a>
        </li>
      </ul>
      <div class="d-flex ms-lg-3 mt-3 mt-lg-0 align-items-center">
          <?php 
          if (!isset($global_settings['enable_translation']) || $global_settings['enable_translation'] == '1'): 
          ?>
          <!-- Google Translate Widget -->
          <div id="desktopTranslateMount" class="me-lg-3 mb-3 mb-lg-0">
            <div id="google_translate_element"></div>
          </div>
          <script type="text/javascript">
            function googleTranslateElementInit() {
              new google.translate.TranslateElement({
                  pageLanguage: 'en', 
                  includedLanguages: 'hi,en', 
                  layout: google.translate.TranslateElement.InlineLayout.SIMPLE
              }, 'google_translate_element');

              // Change default "Select Language" text to "English"
              setTimeout(function() {
                  var combo = document.querySelector('.goog-te-combo');
                  if(combo && combo.options[0]) {
                      combo.options[0].innerHTML = 'English';
                  }
              }, 500);
              setTimeout(function() {
                  var combo = document.querySelector('.goog-te-combo');
                  if(combo && combo.options[0] && combo.options[0].innerHTML !== 'English') {
                      combo.options[0].innerHTML = 'English';
                  }
              }, 1500);
            }
          </script>
          <script type="text/javascript" src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"></script>
          <?php endif; ?>

          <?php if(isset($_SESSION['admin_impersonating']) && $_SESSION['admin_impersonating'] === true): ?>
            <a href="<?= BASE_URL ?>admin/return.php" class="btn btn-sm btn-danger fw-bold me-3 shadow-sm" title="Return to Admin Panel"><i class="fa-solid fa-user-shield me-1"></i> Return Admin</a>
          <?php endif; ?>
          
          <?php if(isset($_SESSION['user_id'])): ?>
            <!-- Notification Bell -->
            <div class="nav-item dropdown me-3">
                <a class="nav-link position-relative px-2" href="#" id="notificationDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <i class="fa-solid fa-bell fs-5 text-dark"></i>
                    <?php if($total_unread > 0): ?>
                        <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size: 0.65rem;">
                            <?= $total_unread ?>
                            <span class="visually-hidden">unread messages</span>
                        </span>
                    <?php endif; ?>
                </a>
                <ul class="dropdown-menu dropdown-menu-end shadow border-0" aria-labelledby="notificationDropdown" style="min-width: min(300px, calc(100vw - 24px)); max-height: 400px; overflow-y: auto;">
                    <li><h6 class="dropdown-header text-warning fw-bold bg-dark text-white py-2"><i class="fa-solid fa-comments me-2"></i> Messages</h6></li>
                    <?php if(empty($notifications)): ?>
                        <li><span class="dropdown-item text-muted text-center py-3 small">No new messages.</span></li>
                    <?php else: ?>
                        <?php foreach($notifications as $notif): 
                            $pic = $notif['profile_pic'] ? BASE_URL . "uploads/profile/" . $notif['profile_pic'] : "https://placehold.co/40x40/f39c12/white?text=U";
                        ?>
                            <li>
                                <a class="dropdown-item py-2 border-bottom" href="<?= BASE_URL ?>discussion.php?user_id=<?= $notif['sender_id'] ?>">
                                    <div class="d-flex align-items-center">
                                        <img src="<?= htmlspecialchars($pic) ?>" class="rounded-circle me-3" style="width: 40px; height: 40px; object-fit: cover;">
                                        <div>
                                            <strong class="d-block text-dark"><?= htmlspecialchars($notif['first_name'] . ' ' . $notif['last_name']) ?></strong>
                                            <small class="text-danger fw-bold"><?= $notif['unread_count'] ?> new message<?= $notif['unread_count'] > 1 ? 's' : '' ?></small>
                                        </div>
                                    </div>
                                </a>
                            </li>
                        <?php endforeach; ?>
                        <li><a class="dropdown-item text-center text-primary small py-2 fw-bold" href="<?= BASE_URL ?>discussion.php">View All Discussions</a></li>
                    <?php endif; ?>
                </ul>
            </div>

            <div class="nav-item dropdown">
                <a class="nav-link dropdown-toggle btn btn-outline-warning text-dark fw-bold px-3 d-flex align-items-center gap-1" href="#" id="userDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false" style="border-radius: 20px;">
                    <img src="<?= htmlspecialchars($nav_user_pic) ?>" class="rounded-circle" style="width: 25px; height: 25px; object-fit: cover; border: 1px solid #f39c12;" alt="Profile">
                    <span><?= htmlspecialchars($_SESSION['first_name'] ?? 'User') ?></span>
                </a>
                <ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2" aria-labelledby="userDropdown">
                    <li><a class="dropdown-item py-2" href="<?= BASE_URL ?>dashboard.php"><i class="fa-solid fa-gauge-high me-2 text-secondary"></i> Dashboard</a></li>
                    <?php if($nav_role_id == 4): ?>
                    <li><a class="dropdown-item py-2 fw-bold text-primary" href="<?= BASE_URL ?>student-chat.php"><i class="fa-solid fa-users-rectangle me-2"></i> My Class Chat</a></li>
                    <?php endif; ?>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item py-2 text-danger fw-bold" href="<?= BASE_URL ?>logout.php"><i class="fa-solid fa-right-from-bracket me-2"></i> Logout</a></li>
                </ul>
            </div>
          <?php else: ?>
            <style>
            @keyframes heartbeat { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } } 
            .btn-vip { animation: heartbeat 1.5s infinite; background: linear-gradient(45deg, #ff0000, #ff7300); color: white; border: none; }
            .btn-vip:hover { color: white; background: linear-gradient(45deg, #ff7300, #ff0000); }
            </style>
            <a href="<?= BASE_URL ?>free-vip.php" class="btn btn-sm btn-vip fw-bold me-2 shadow-sm rounded-pill px-3 text-nowrap"><i class="fa-solid fa-gift me-1"></i> VIP Offer</a>
            <a href="<?= BASE_URL ?>login.php" class="btn btn-outline-warning me-2">Login</a>
            <a href="<?= BASE_URL ?>register.php" class="btn btn-warning text-white fw-bold">Register</a>
          <?php endif; ?>
      </div>
    </div>
  </div>
</nav>

<div class="mobile-nav-overlay d-lg-none" id="mobileNavOverlay"></div>
<div class="mobile-nav-drawer d-lg-none" id="mobileNavDrawer" role="dialog" aria-label="Mobile navigation">
  <div class="drawer-header">
    <a class="navbar-brand text-warning fw-bold d-flex align-items-center" href="<?= BASE_URL ?>">
      <?php if(!empty($global_settings['logo_image'])): ?>
          <img src="<?= BASE_URL ?>uploads/banners/<?= htmlspecialchars($global_settings['logo_image']) ?>" alt="Logo" class="d-inline-block align-text-top me-2" style="max-height: 40px; border-radius: 5px;">
      <?php else: ?>
          <img src="https://placehold.co/40x40/orange/white?text=V" alt="Logo" class="d-inline-block align-text-top me-2" style="border-radius: 5px;">
          <?= SITE_NAME ?>
      <?php endif; ?>
    </a>
    <button class="btn-close" type="button" id="mobileMenuClose" aria-label="Close navigation menu"></button>
  </div>

  <div id="mobileTranslateMount" class="drawer-translate-wrap"></div>

  <div class="drawer-nav">
    <div class="mobile-drawer-section-title">Explore</div>
    <ul class="navbar-nav">
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('index.php', $current_page) ?>" href="<?= BASE_URL ?>"><span class="nav-link-content"><i class="fa-solid fa-house text-warning"></i> Home</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('about.php', $current_page) ?>" href="<?= BASE_URL ?>about.php"><span class="nav-link-content"><i class="fa-solid fa-circle-info text-secondary"></i> About Samaj</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= ($current_page == 'matrimony.php') ? 'active text-danger fw-bold' : 'text-danger fw-semibold' ?>" href="<?= BASE_URL ?>matrimony.php"><span class="nav-link-content"><i class="fa-solid fa-heart text-danger"></i> Matrimony</span></a>
      </li>
      <li class="nav-item">
        <?php $is_mock_active = isMockTestsActive($current_page) !== ''; ?>
        <button class="nav-link w-100 border-0 bg-transparent text-start <?= isMockTestsActive($current_page) ?> text-primary fw-bold" type="button" data-bs-toggle="collapse" data-bs-target="#mobileMockTestsSubmenu" aria-expanded="<?= $is_mock_active ? 'true' : 'false' ?>" aria-controls="mobileMockTestsSubmenu">
          <span class="nav-link-content"><i class="fa-solid fa-graduation-cap text-primary"></i> Mock Tests</span>
          <i class="fa-solid fa-chevron-down small text-muted"></i>
        </button>
        <div class="collapse <?= $is_mock_active ? 'show' : '' ?> ps-3" id="mobileMockTestsSubmenu">
          <ul class="navbar-nav border-start border-2 border-primary-subtle ps-2 my-1">
            <li class="nav-item">
              <a class="nav-link py-2 <?= isMockTestsActive($current_page) ?>" href="<?= BASE_URL ?>mock-tests.php"><span class="nav-link-content"><i class="fa-solid fa-graduation-cap text-primary"></i> Online Mock Tests</span></a>
            </li>
            <li class="nav-item">
              <a class="nav-link py-2" href="<?= BASE_URL ?>english-learning/" target="_blank" rel="noopener noreferrer"><span class="nav-link-content"><i class="fa-solid fa-book-open text-success"></i> English Stories &amp; Learning</span></a>
            </li>
          </ul>
        </div>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('events.php', $current_page) ?>" href="<?= BASE_URL ?>events.php"><span class="nav-link-content"><i class="fa-regular fa-calendar-days text-secondary"></i> Events</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('blogs.php', $current_page) ?>" href="<?= BASE_URL ?>blogs.php"><span class="nav-link-content"><i class="fa-solid fa-newspaper text-secondary"></i> Blogs</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('gallery.php', $current_page) ?>" href="<?= BASE_URL ?>gallery.php"><span class="nav-link-content"><i class="fa-solid fa-images text-secondary"></i> Gallery</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('contact.php', $current_page) ?>" href="<?= BASE_URL ?>contact.php"><span class="nav-link-content"><i class="fa-solid fa-envelope text-secondary"></i> Contact Us</span></a>
      </li>
    </ul>

    <div class="mobile-drawer-section-title">Services &amp; Tools</div>
    <ul class="navbar-nav">
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('community-directory.php', $current_page) ?>" href="<?= BASE_URL ?>community-directory.php"><span class="nav-link-content"><i class="fa-solid fa-users text-warning"></i> Community Directory</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('business-directory.php', $current_page) ?>" href="<?= BASE_URL ?>business-directory.php"><span class="nav-link-content"><i class="fa-solid fa-briefcase text-warning"></i> Business Directory</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('web-services.php', $current_page) ?> fw-bold text-primary" href="<?= BASE_URL ?>web-services.php"><span class="nav-link-content"><i class="fa-solid fa-code text-primary"></i> IT &amp; Web Services</span> <span class="badge bg-danger rounded-pill">New</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('jobs.php', $current_page) ?>" href="<?= BASE_URL ?>jobs.php"><span class="nav-link-content"><i class="fa-solid fa-user-tie text-secondary"></i> Jobs</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('education.php', $current_page) ?>" href="<?= BASE_URL ?>education.php"><span class="nav-link-content"><i class="fa-solid fa-book-open text-secondary"></i> Education &amp; Scholarships</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('blood-bank.php', $current_page) ?>" href="<?= BASE_URL ?>blood-bank.php"><span class="nav-link-content"><i class="fa-solid fa-droplet text-danger"></i> Blood Bank</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('download-software.php', $current_page) ?>" href="<?= BASE_URL ?>download-software.php"><span class="nav-link-content"><i class="fa-solid fa-mobile-screen-button text-secondary"></i> Download Software</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('dashboard.html', $current_page) ?>" href="<?= BASE_URL ?>video_tool/professional-video-studio/dashboard.html"><span class="nav-link-content"><i class="fa-solid fa-video text-secondary"></i> Video Tool</span></a>
      </li>
      <li class="nav-item">
        <a class="nav-link <?= isActiveNav('video-downloader.php', $current_page) ?>" href="<?= BASE_URL ?>video-downloader.php"><span class="nav-link-content"><i class="fa-solid fa-cloud-arrow-down text-secondary"></i> Video Downloader</span></a>
      </li>
    </ul>

    <div class="drawer-actions">
      <?php if(isset($_SESSION['admin_impersonating']) && $_SESSION['admin_impersonating'] === true): ?>
        <a href="<?= BASE_URL ?>admin/return.php" class="btn btn-danger fw-bold w-100 mb-2"><i class="fa-solid fa-user-shield me-1"></i> Return to Admin Panel</a>
      <?php endif; ?>
      <?php if(isset($_SESSION['user_id'])): ?>
        <div class="d-flex align-items-center gap-2 p-2 bg-light rounded-3 mb-2">
          <img src="<?= htmlspecialchars($nav_user_pic) ?>" class="rounded-circle" style="width: 34px; height: 34px; object-fit: cover;" alt="Profile">
          <div class="min-w-0">
            <strong class="d-block text-truncate small"><?= htmlspecialchars($_SESSION['first_name'] ?? 'Member') ?></strong>
            <small class="text-muted">Signed in</small>
          </div>
        </div>
        <a href="<?= BASE_URL ?>dashboard.php" class="btn btn-outline-warning mb-2"><i class="fa-solid fa-gauge-high me-1"></i> Dashboard</a>
        <a href="<?= BASE_URL ?>discussion.php" class="btn btn-outline-secondary mb-2"><i class="fa-solid fa-comments me-1"></i> Discussions<?php if($total_unread > 0): ?> <span class="badge bg-danger ms-1"><?= $total_unread ?></span><?php endif; ?></a>
        <?php if($nav_role_id == 4): ?>
        <a href="<?= BASE_URL ?>student-chat.php" class="btn btn-outline-primary mb-2"><i class="fa-solid fa-users-rectangle me-1"></i> My Class Chat</a>
        <?php endif; ?>
        <a href="<?= BASE_URL ?>logout.php" class="btn btn-danger text-white"><i class="fa-solid fa-right-from-bracket me-1"></i> Logout</a>
      <?php else: ?>
        <a href="<?= BASE_URL ?>free-vip.php" class="btn btn-vip fw-bold w-100 mb-3 shadow-sm rounded-pill"><i class="fa-solid fa-gift me-1"></i> Claim Free VIP</a>
        <a href="<?= BASE_URL ?>login.php" class="btn btn-outline-warning mb-2">Login</a>
        <a href="<?= BASE_URL ?>register.php" class="btn btn-warning text-white">Register</a>
      <?php endif; ?>
    </div>
  </div>
</div>
