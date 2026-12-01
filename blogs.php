<?php
$page_title = "Community Blogs";
require_once __DIR__ . '/includes/db.php';
require_once __DIR__ . '/includes/session.php';
require_once __DIR__ . '/includes/blog_helper.php';

// Fetch all approved blogs with author name, average rating, and comment count safely
$blogs = [];
try {
    $query = "
        SELECT b.*, u.first_name, u.last_name,
            (SELECT COUNT(*) FROM blog_comments bc WHERE bc.blog_id = b.id) as comment_count,
            (SELECT AVG(rating) FROM blog_ratings br WHERE br.blog_id = b.id) as avg_rating
        FROM blogs b
        JOIN users u ON b.user_id = u.id
        WHERE b.status = 'approved'
        ORDER BY b.created_at DESC
    ";
    $blogs = $pdo->query($query)->fetchAll();
} catch (PDOException $e) {
    try {
        // Fallback without subqueries in case blog_comments or blog_ratings don't exist yet
        $query_simple = "
            SELECT b.*, u.first_name, u.last_name, 0 as comment_count, 0 as avg_rating
            FROM blogs b
            JOIN users u ON b.user_id = u.id
            WHERE b.status = 'approved'
            ORDER BY b.created_at DESC
        ";
        $blogs = $pdo->query($query_simple)->fetchAll();
    } catch (PDOException $e2) {
        $blogs = [];
    }
}

require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/navbar.php';
?>
<?php $banner_img = function_exists('getUiImage') ? getUiImage('banner_blogs', 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1920&auto=format&fit=crop') : 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1920&auto=format&fit=crop'; ?>
<div class="page-banner mb-4">
    <img src="<?= htmlspecialchars($banner_img) ?>" class="img-fluid w-100 shadow-sm" style="max-height: 400px; object-fit: cover;" alt="Community Blogs Banner" decoding="async">
</div>

<div class="container py-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 gap-3">
        <div>
            <h1 class="fw-bold text-warning mb-2">Community Blogs</h1>
            <p class="text-muted mb-0">Read, share, and write articles related to the Vishwakarma community.</p>
        </div>
        <div>
            <?php if(isset($_SESSION['user_id'])): ?>
                <a href="blog-create.php" class="btn btn-warning fw-bold px-4"><i class="fa-solid fa-pen-nib me-2"></i> Write a Blog</a>
            <?php else: ?>
                <a href="login.php" class="btn btn-outline-warning fw-bold px-4">Login to Write</a>
            <?php endif; ?>
        </div>
    </div>

    <?php displayFlashMessage(); ?>

    <div class="row g-4">
        <?php if (count($blogs) > 0): ?>
            <?php foreach ($blogs as $blog): 
                $rank = function_exists('getBloggerRank') ? getBloggerRank($blog['user_id'], $pdo) : ['title' => 'Beginner Blogger', 'class' => 'badge bg-secondary', 'icon' => 'fa-solid fa-seedling', 'points' => 0];
                $clean_content = strip_tags($blog['content'] ?? '');
                if (function_exists('mb_strimwidth')) {
                    $short_content = mb_strimwidth($clean_content, 0, 120, "...");
                } else {
                    $short_content = (strlen($clean_content) > 120) ? substr($clean_content, 0, 117) . '...' : $clean_content;
                }
            ?>
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 border-0 shadow-sm hover-lift">
                        <?php if ($blog['image_path']): ?>
                            <img src="<?= BASE_URL ?>uploads/blogs/<?= htmlspecialchars($blog['image_path']) ?>" class="card-img-top" alt="<?= htmlspecialchars($blog['title']) ?>" style="height: 200px; object-fit: cover;" loading="lazy" decoding="async">
                        <?php else: ?>
                            <div class="card-img-top bg-light d-flex align-items-center justify-content-center text-muted" style="height: 200px;">
                                <i class="fa-solid fa-newspaper fa-3x"></i>
                            </div>
                        <?php endif; ?>
                        
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title fw-bold text-dark mb-3">
                                <a href="blog-detail.php?id=<?= $blog['id'] ?>" class="text-decoration-none text-dark stretched-link">
                                    <?= htmlspecialchars($blog['title']) ?>
                                </a>
                            </h5>
                            <p class="card-text text-muted small mb-4 flex-grow-1">
                                <?= htmlspecialchars($short_content) ?>
                            </p>
                            
                            <div class="d-flex justify-content-between align-items-center pt-3 border-top mt-auto">
                                <div class="text-muted small">
                                    <div class="mb-1">
                                        <i class="fa-solid fa-user me-1 text-warning"></i> <?= htmlspecialchars($blog['first_name'] . ' ' . $blog['last_name']) ?>
                                    </div>
                                    <span class="<?= $rank['class'] ?> fw-normal" title="<?= $rank['points'] ?> Points"><i class="<?= $rank['icon'] ?> me-1"></i><?= $rank['title'] ?></span>
                                </div>
                                <div class="text-muted small">
                                    <span class="me-3"><i class="fa-solid fa-star text-warning"></i> <?= number_format($blog['avg_rating'] ?? 0, 1) ?></span>
                                    <span><i class="fa-solid fa-comment text-secondary"></i> <?= $blog['comment_count'] ?></span>
                                </div>
                            </div>
                        </div>
                        <div class="card-footer bg-white border-0 pb-3 pt-0 d-flex justify-content-between align-items-center">
                            <small class="text-muted"><i class="fa-regular fa-clock me-1"></i> <?= date('d M Y', strtotime($blog['created_at'])) ?></small>
                            <?php if (isset($_SESSION['user_id']) && $_SESSION['user_id'] == $blog['user_id']): ?>
                                <div>
                                    <a href="blog-edit.php?id=<?= $blog['id'] ?>" class="btn btn-sm btn-outline-primary" title="Edit"><i class="fa-solid fa-pen"></i></a>
                                    <form action="api/delete_blog.php" method="POST" class="d-inline" onsubmit="return confirm('Are you sure you want to delete this blog?');">
                                        <input type="hidden" name="blog_id" value="<?= $blog['id'] ?>">
                                        <button type="submit" class="btn btn-sm btn-outline-danger" title="Delete"><i class="fa-solid fa-trash"></i></button>
                                    </form>
                                </div>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        <?php else: ?>
            <div class="col-12 text-center py-5">
                <i class="fa-solid fa-pen-fancy fa-4x text-muted mb-3"></i>
                <h3 class="fw-bold text-dark">No blogs found</h3>
                <p class="text-muted">Be the first one to share your thoughts with the community!</p>
                <?php if(isset($_SESSION['user_id'])): ?>
                    <a href="blog-create.php" class="btn btn-warning fw-bold mt-3">Write a Blog</a>
                <?php else: ?>
                    <a href="login.php" class="btn btn-warning fw-bold mt-3">Login to Write</a>
                <?php endif; ?>
            </div>
        <?php endif; ?>
    </div>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
