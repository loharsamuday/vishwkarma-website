<?php
$page_title = 'Bulk Import Questions';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/session.php';

if (!isset($_SESSION['admin_id'])) {
    header('Location: index.php');
    exit;
}

if (!isset($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

const MTQI_HEADERS = [
    'question_no',
    'question',
    'option_a',
    'option_b',
    'option_c',
    'option_d',
    'correct_answer',
    'explanation'
];
const MTQI_MAX_FILE_SIZE = 10485760;
const MTQI_MAX_ROWS = 10000;

function mtqiEscape($value)
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function mtqiRemoveStagedFile($state)
{
    if (isset($state['path']) && is_string($state['path']) && is_file($state['path'])) {
        @unlink($state['path']);
    }
}

function mtqiCsvDownload($filename, array $rows)
{
    header('Content-Type: text/csv; charset=UTF-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('X-Content-Type-Options: nosniff');
    $output = fopen('php://output', 'w');
    fwrite($output, "\xEF\xBB\xBF");
    foreach ($rows as $row) {
        fputcsv($output, $row, ',', '"', '');
    }
    fclose($output);
    exit;
}

function mtqiValidateQuestionRow(array $record, $rowNumber, array &$seenQuestions, PDO $pdo, $subjectId, PDOStatement $duplicateLookup)
{
    if (count($record) !== count(MTQI_HEADERS)) {
        return ['error' => 'Expected exactly 8 columns; found ' . count($record) . '.'];
    }

    $values = [];
    foreach ($record as $value) {
        $value = preg_replace('/^\s+|\s+$/u', '', (string)$value);
        if ($value === null || preg_match('//u', $value) !== 1) {
            return ['error' => 'A field contains invalid UTF-8 text. Save the CSV as UTF-8 and retry.'];
        }
        if (strpos($value, "\0") !== false) {
            return ['error' => 'A field contains a null byte and cannot be imported.'];
        }
        $values[] = $value;
    }

    list($questionNumber, $question, $optionA, $optionB, $optionC, $optionD, $answer, $explanation) = $values;
    $rowErrors = [];
    if ($questionNumber === '') {
        $rowErrors[] = 'Question number is required.';
    }
    if ($question === '') {
        $rowErrors[] = 'Question text is required.';
    }
    foreach (['Option A' => $optionA, 'Option B' => $optionB, 'Option C' => $optionC, 'Option D' => $optionD] as $label => $option) {
        if ($option === '') {
            $rowErrors[] = $label . ' is required.';
        }
    }
    $answer = strtoupper($answer);
    if (!in_array($answer, ['A', 'B', 'C', 'D'], true)) {
        $rowErrors[] = 'Correct answer must be A, B, C, or D.';
    }

    foreach ([$question, $optionA, $optionB, $optionC, $optionD, $explanation] as $text) {
        if (strlen(htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')) > 65535) {
            $rowErrors[] = 'Question or option text exceeds the database field limit.';
            break;
        }
    }
    if ($rowErrors) {
        return ['error' => implode(' ', $rowErrors)];
    }

    $questionKey = hash('sha256', mb_strtolower($question, 'UTF-8'));
    if (isset($seenQuestions[$questionKey])) {
        return ['duplicate' => 'This question is repeated in the uploaded CSV.'];
    }
    $seenQuestions[$questionKey] = true;

    $escapedQuestion = htmlspecialchars($question, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $duplicateLookup->execute([$subjectId, $question, $escapedQuestion]);
    if ($duplicateLookup->fetchColumn()) {
        return ['duplicate' => 'A matching question already exists for the selected subject.'];
    }

    return [
        'question_no' => $questionNumber,
        'question' => $question,
        'option_a' => $optionA,
        'option_b' => $optionB,
        'option_c' => $optionC,
        'option_d' => $optionD,
        'correct_answer' => $answer,
        'explanation' => $explanation
    ];
}

function mtqiProcessCsv($path, $subjectId, PDO $pdo, $onValid = null, $previewLimit = 25)
{
    $handle = fopen($path, 'rb');
    if ($handle === false) {
        throw new RuntimeException('The staged CSV file could not be opened.');
    }

    try {
        $headers = fgetcsv($handle, null, ',', '"', '');
        if (!is_array($headers)) {
            throw new RuntimeException('The uploaded CSV is empty.');
        }
        $headers[0] = preg_replace('/^\xEF\xBB\xBF/', '', (string)$headers[0]);
        $headers = array_map(function ($value) {
            return trim((string)$value);
        }, $headers);
        if ($headers !== MTQI_HEADERS) {
            throw new RuntimeException('CSV header does not match the required 8 columns and order.');
        }

        $duplicateLookup = $pdo->prepare(
            'SELECT id FROM mt_questions
             WHERE subject_id = ? AND (TRIM(question_text) = ? OR TRIM(question_text) = ?)
             LIMIT 1'
        );
        $result = [
            'total' => 0,
            'valid' => 0,
            'invalid' => 0,
            'duplicates' => 0,
            'errors' => [],
            'preview' => []
        ];
        $seenQuestions = [];
        $rowNumber = 1;

        while (($record = fgetcsv($handle, null, ',', '"', '')) !== false) {
            $rowNumber++;
            if ($record === [null] || (count($record) === 1 && trim((string)$record[0]) === '')) {
                continue;
            }
            $result['total']++;
            if ($result['total'] > MTQI_MAX_ROWS) {
                throw new RuntimeException('CSV contains more than ' . MTQI_MAX_ROWS . ' question rows. Split it into smaller files.');
            }

            $validated = mtqiValidateQuestionRow($record, $rowNumber, $seenQuestions, $pdo, $subjectId, $duplicateLookup);
            if (isset($validated['error'])) {
                $result['invalid']++;
                $result['errors'][] = ['row' => $rowNumber, 'type' => 'Invalid', 'message' => $validated['error']];
                continue;
            }
            if (isset($validated['duplicate'])) {
                $result['duplicates']++;
                $result['errors'][] = ['row' => $rowNumber, 'type' => 'Duplicate', 'message' => $validated['duplicate']];
                continue;
            }

            $result['valid']++;
            if (count($result['preview']) < $previewLimit) {
                $result['preview'][] = ['row' => $rowNumber] + $validated;
            }
            if (is_callable($onValid)) {
                $onValid($validated, $rowNumber);
            }
        }

        return $result;
    } finally {
        fclose($handle);
    }
}

function mtqiDifficultyToDatabase($difficulty)
{
    if ($difficulty === 'Medium') {
        return 'Moderate';
    }
    if ($difficulty === 'Hard') {
        return 'Difficult';
    }
    return $difficulty;
}

function mtqiDetectLanguage(array $row)
{
    $text = implode(' ', [$row['question'], $row['option_a'], $row['option_b'], $row['option_c'], $row['option_d'], $row['explanation']]);
    $hasHindi = preg_match('/\p{Devanagari}/u', $text) === 1;
    $hasEnglish = preg_match('/[A-Za-z]/', $text) === 1;
    if ($hasHindi && $hasEnglish) {
        return 'Bilingual';
    }
    return $hasHindi ? 'Hindi' : 'English';
}

$errors = [];
$report = $_SESSION['mt_question_import_report'] ?? null;
unset($_SESSION['mt_question_import_report']);
$preview = $_SESSION['mt_question_import_preview'] ?? null;

if ($preview && (!isset($preview['path']) || !is_file($preview['path']) || time() - (int)$preview['created_at'] > 3600)) {
    mtqiRemoveStagedFile($preview);
    unset($_SESSION['mt_question_import_preview']);
    $preview = null;
}

if (isset($_GET['download_template'])) {
    mtqiCsvDownload('question_import_template.csv', [
        MTQI_HEADERS,
        ['1', '', '', '', '', '', '', ''],
        ['2', '', '', '', '', '', '', ''],
        ['3', '', '', '', '', '', '', '']
    ]);
}
if (isset($_GET['download_sample'])) {
    mtqiCsvDownload('sample_questions.csv', [
        MTQI_HEADERS,
        ['1', 'What is the capital of India?', 'Mumbai', 'New Delhi', 'Patna', 'Kolkata', 'B', 'New Delhi is the capital of India.'],
        ['2', 'What is 25 multiplied by 4?', '50', '75', '100', '125', 'C', '25 multiplied by 4 equals 100.']
    ]);
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $csrfToken = $_POST['csrf_token'] ?? '';
    if (!is_string($csrfToken) || !hash_equals($_SESSION['csrf_token'], $csrfToken)) {
        http_response_code(400);
        $errors[] = 'Your security token expired. Refresh the page and try again.';
    } elseif (($_POST['action'] ?? '') === 'preview') {
        $subjectId = filter_var($_POST['subject_id'] ?? '', FILTER_VALIDATE_INT);
        $topicId = ($_POST['topic_id'] ?? '') === '' ? null : filter_var($_POST['topic_id'], FILTER_VALIDATE_INT);
        $categoryId = ($_POST['category_id'] ?? '') === '' ? null : filter_var($_POST['category_id'], FILTER_VALIDATE_INT);
        $difficulty = $_POST['difficulty'] ?? '';
        $status = $_POST['question_status'] ?? '';
        $file = $_FILES['csv_file'] ?? null;

        if (!$subjectId || ($topicId !== null && !$topicId) || ($categoryId !== null && !$categoryId)) {
            $errors[] = 'Select a valid subject, topic, and exam category.';
        }
        if (!in_array($difficulty, ['Easy', 'Medium', 'Hard'], true)) {
            $errors[] = 'Select a valid difficulty level.';
        }
        if (!in_array($status, ['active', 'inactive'], true)) {
            $errors[] = 'Select a valid question status.';
        }

        if (!$errors) {
            $subjectStmt = $pdo->prepare("SELECT id, name FROM mt_subjects WHERE id = ? AND status = 'active'");
            $subjectStmt->execute([$subjectId]);
            $subject = $subjectStmt->fetch(PDO::FETCH_ASSOC);
            if (!$subject) {
                $errors[] = 'The selected subject is unavailable or inactive.';
            }

            $topic = null;
            if ($topicId) {
                $topicStmt = $pdo->prepare("SELECT id, name FROM mt_topics WHERE id = ? AND subject_id = ? AND status = 'active'");
                $topicStmt->execute([$topicId, $subjectId]);
                $topic = $topicStmt->fetch(PDO::FETCH_ASSOC);
                if (!$topic) {
                    $errors[] = 'The selected topic does not belong to this subject or is inactive.';
                }
            }

            $category = null;
            if ($categoryId) {
                $categoryStmt = $pdo->prepare("SELECT id, name FROM mt_exam_categories WHERE id = ? AND status = 'active'");
                $categoryStmt->execute([$categoryId]);
                $category = $categoryStmt->fetch(PDO::FETCH_ASSOC);
                if (!$category) {
                    $errors[] = 'The selected exam category is unavailable or inactive.';
                }
            }
        }

        if (!is_array($file) || !isset($file['error'], $file['size'], $file['name'], $file['tmp_name']) ||
            !is_int($file['error']) || !is_string($file['name']) || !is_string($file['tmp_name'])) {
            $errors[] = 'The uploaded file information is invalid.';
        } elseif ($file['error'] !== UPLOAD_ERR_OK) {
            $uploadError = $file['error'] ?? UPLOAD_ERR_NO_FILE;
            $errors[] = $uploadError === UPLOAD_ERR_INI_SIZE || $uploadError === UPLOAD_ERR_FORM_SIZE
                ? 'The uploaded file exceeds the server upload limit.'
                : 'CSV upload failed (upload error ' . (int)$uploadError . ').';
        } elseif ((int)$file['size'] <= 0 || (int)$file['size'] > MTQI_MAX_FILE_SIZE) {
            $errors[] = 'CSV file must be between 1 byte and 10 MB.';
        } elseif (strtolower(pathinfo($file['name'], PATHINFO_EXTENSION)) !== 'csv') {
            $errors[] = 'Only files with the .csv extension are accepted.';
        } elseif (!class_exists('finfo')) {
            $errors[] = 'The server fileinfo extension is required to validate uploaded CSV files.';
        } else {
            $finfo = new finfo(FILEINFO_MIME_TYPE);
            $mimeType = $finfo->file($file['tmp_name']);
            $allowedMimeTypes = ['text/csv', 'text/plain', 'application/csv', 'application/vnd.ms-excel', 'text/comma-separated-values', 'application/octet-stream'];
            if (!in_array($mimeType, $allowedMimeTypes, true)) {
                $errors[] = 'The uploaded file does not appear to be a CSV document.';
            }
        }

        if (!$errors) {
            $tempDirectory = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'vishwkarma-question-imports';
            if (!is_dir($tempDirectory) && !mkdir($tempDirectory, 0700, true) && !is_dir($tempDirectory)) {
                $errors[] = 'The secure temporary upload directory could not be created.';
            } else {
                $stagedPath = tempnam($tempDirectory, 'qimport_');
                if ($stagedPath === false || !move_uploaded_file($file['tmp_name'], $stagedPath)) {
                    if ($stagedPath !== false && is_file($stagedPath)) {
                        @unlink($stagedPath);
                    }
                    $errors[] = 'The uploaded file could not be staged securely.';
                } else {
                    @chmod($stagedPath, 0600);
                    try {
                        $stats = mtqiProcessCsv($stagedPath, $subjectId, $pdo);
                        mtqiRemoveStagedFile($preview);
                        $newPreview = [
                            'path' => $stagedPath,
                            'file_name' => basename(str_replace('\\', '/', $file['name'])),
                            'settings' => [
                                'subject_id' => $subjectId,
                                'subject_name' => $subject['name'],
                                'topic_id' => $topic ? (int)$topic['id'] : null,
                                'topic_name' => $topic ? $topic['name'] : null,
                                'category_id' => $category ? (int)$category['id'] : null,
                                'category_name' => $category ? $category['name'] : null,
                                'difficulty' => $difficulty,
                                'status' => $status
                            ],
                            'stats' => $stats,
                            'created_at' => time(),
                            'token' => bin2hex(random_bytes(32))
                        ];
                        $_SESSION['mt_question_import_preview'] = $newPreview;
                        header('Location: mt_question_import.php');
                        exit;
                    } catch (RuntimeException $e) {
                        mtqiRemoveStagedFile(['path' => $stagedPath]);
                        $errors[] = $e->getMessage();
                    } catch (PDOException $e) {
                        mtqiRemoveStagedFile(['path' => $stagedPath]);
                        error_log('Question CSV preview failed: ' . $e->getMessage());
                        $errors[] = 'The CSV could not be validated against the question bank. Please try again.';
                    }
                }
            }
        }
    } elseif (($_POST['action'] ?? '') === 'import') {
        $state = $_SESSION['mt_question_import_preview'] ?? null;
        $importToken = $_POST['import_token'] ?? '';
        if (!$state || !isset($state['token']) || !is_string($importToken) || !hash_equals($state['token'], $importToken) || !is_file($state['path'])) {
            $errors[] = 'The preview expired or is no longer available. Upload the CSV again.';
        } elseif (time() - (int)$state['created_at'] > 3600) {
            mtqiRemoveStagedFile($state);
            unset($_SESSION['mt_question_import_preview']);
            $errors[] = 'The preview expired after one hour. Upload the CSV again.';
        } else {
            $settings = $state['settings'];
            $insert = $pdo->prepare(
                'INSERT INTO mt_questions
                 (question_type, question_text, option_a, option_b, option_c, option_d, option_e, correct_option,
                  explanation, short_trick, subject_id, topic_id, difficulty_level, marks, negative_marks, language, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $importedIds = [];
            $pdo->beginTransaction();
            try {
                $stats = mtqiProcessCsv($state['path'], $settings['subject_id'], $pdo, function ($row) use ($insert, $settings, &$importedIds, $pdo) {
                    $insert->execute([
                        'single_mcq',
                        htmlspecialchars($row['question'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
                        htmlspecialchars($row['option_a'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
                        htmlspecialchars($row['option_b'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
                        htmlspecialchars($row['option_c'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
                        htmlspecialchars($row['option_d'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
                        null,
                        $row['correct_answer'],
                        $row['explanation'],
                        '',
                        $settings['subject_id'],
                        $settings['topic_id'],
                        mtqiDifficultyToDatabase($settings['difficulty']),
                        1.00,
                        0.25,
                        mtqiDetectLanguage($row),
                        $settings['status']
                    ]);
                    $importedIds[] = (int)$pdo->lastInsertId();
                });

                $adminStmt = $pdo->prepare('SELECT username FROM admin_users WHERE id = ?');
                $adminStmt->execute([$_SESSION['admin_id']]);
                $adminName = $adminStmt->fetchColumn();
                $details = [
                    'errors' => $stats['errors'],
                    'imported_question_ids' => $importedIds
                ];
                $history = $pdo->prepare(
                    'INSERT INTO mt_question_imports
                     (subject_name, topic_name, exam_category_name, difficulty_level, question_status, file_name,
                      total_questions, imported_questions, failed_questions, duplicate_questions, admin_id, admin_name, details_json)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
                );
                $history->execute([
                    $settings['subject_name'],
                    $settings['topic_name'],
                    $settings['category_name'],
                    $settings['difficulty'],
                    $settings['status'],
                    $state['file_name'],
                    $stats['total'],
                    count($importedIds),
                    $stats['invalid'],
                    $stats['duplicates'],
                    $_SESSION['admin_id'],
                    $adminName ?: 'Admin #' . (int)$_SESSION['admin_id'],
                    json_encode($details, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE)
                ]);
                $importId = (int)$pdo->lastInsertId();
                $pdo->commit();

                $_SESSION['mt_question_import_report'] = [
                    'id' => $importId,
                    'total' => $stats['total'],
                    'imported' => count($importedIds),
                    'invalid' => $stats['invalid'],
                    'duplicates' => $stats['duplicates'],
                    'skipped' => $stats['duplicates'],
                    'failed' => $stats['invalid']
                ];
                mtqiRemoveStagedFile($state);
                unset($_SESSION['mt_question_import_preview']);
                header('Location: mt_question_import.php');
                exit;
            } catch (PDOException $e) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }
                error_log('Question CSV import failed: ' . $e->getMessage());
                $errors[] = 'Import failed because of a database error. No questions from this batch were saved.';
            } catch (RuntimeException $e) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }
                $errors[] = $e->getMessage();
            }
        }
    }
}

$subjects = $pdo->query("SELECT id, name FROM mt_subjects WHERE status = 'active' ORDER BY name ASC")->fetchAll(PDO::FETCH_ASSOC);
$topics = $pdo->query("SELECT id, subject_id, name FROM mt_topics WHERE status = 'active' ORDER BY name ASC")->fetchAll(PDO::FETCH_ASSOC);
$categories = $pdo->query("SELECT id, name FROM mt_exam_categories WHERE status = 'active' ORDER BY name ASC")->fetchAll(PDO::FETCH_ASSOC);
$historyRows = $pdo->query('SELECT id, subject_name, topic_name, file_name, total_questions, imported_questions, failed_questions, duplicate_questions, admin_name, created_at FROM mt_question_imports ORDER BY id DESC LIMIT 50')->fetchAll(PDO::FETCH_ASSOC);

$historyDetail = null;
if (isset($_GET['import_id']) && filter_var($_GET['import_id'], FILTER_VALIDATE_INT)) {
    $detailStmt = $pdo->prepare('SELECT * FROM mt_question_imports WHERE id = ?');
    $detailStmt->execute([(int)$_GET['import_id']]);
    $historyDetail = $detailStmt->fetch(PDO::FETCH_ASSOC) ?: null;
}

$topicsJson = json_encode($topics, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE);
$aiPrompt = "Generate exam-oriented multiple-choice questions for the selected subject and topic.\n\nGenerate the requested number of questions.\n\nRequirements:\n\n- Each question must have exactly four options.\n- Only one correct answer.\n- Correct answer must be represented by A, B, C, or D.\n- Questions must be factually accurate and unambiguous.\n- Do not repeat questions.\n- Include a short explanation.\n- Follow the requested difficulty level.\n- Output only valid CSV.\n- Use this exact header:\nquestion_no,question,option_a,option_b,option_c,option_d,correct_answer,explanation\n\nDo not add Markdown code fences or additional commentary.";
?>
<?php require_once __DIR__ . '/includes/header.php'; ?>
<div class="main-content">
    <div class="d-flex justify-content-between align-items-center mb-4 bg-white p-3 shadow-sm rounded">
        <h3 class="mb-0 text-dark"><i class="fa-solid fa-file-csv text-success me-2"></i> Bulk Import Questions</h3>
        <a href="mt_questions.php" class="btn btn-secondary"><i class="fa-solid fa-arrow-left me-1"></i> Back to Bank</a>
    </div>

    <?php displayFlashMessage(); ?>
    <?php if ($report): ?>
        <div class="alert alert-success">
            <h5 class="alert-heading">Import report #<?= (int)$report['id'] ?></h5>
            <div class="row g-2">
                <div class="col-6 col-md-2"><strong>Total rows:</strong> <?= (int)$report['total'] ?></div>
                <div class="col-6 col-md-2"><strong>Imported:</strong> <?= (int)$report['imported'] ?></div>
                <div class="col-6 col-md-2"><strong>Skipped:</strong> <?= (int)$report['skipped'] ?></div>
                <div class="col-6 col-md-2"><strong>Failed:</strong> <?= (int)$report['failed'] ?></div>
                <div class="col-6 col-md-2"><strong>Invalid:</strong> <?= (int)$report['invalid'] ?></div>
                <div class="col-6 col-md-2"><strong>Duplicates:</strong> <?= (int)$report['duplicates'] ?></div>
            </div>
        </div>
    <?php endif; ?>
    <?php if ($errors): ?>
        <div class="alert alert-danger" role="alert">
            <strong>Could not process the request:</strong>
            <ul class="mb-0 mt-2"><?php foreach ($errors as $error): ?><li><?= mtqiEscape($error) ?></li><?php endforeach; ?></ul>
        </div>
    <?php endif; ?>

    <div class="row g-4">
        <div class="col-lg-8">
            <div class="card border-0 shadow-sm p-4 mb-4" id="selection">
                <h5 class="fw-bold mb-3">A. Subject and Topic Selection</h5>
                <form method="post" enctype="multipart/form-data">
                    <input type="hidden" name="csrf_token" value="<?= mtqiEscape($_SESSION['csrf_token']) ?>">
                    <input type="hidden" name="action" value="preview">
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label for="subject_id" class="form-label fw-bold">Subject *</label>
                            <select class="form-select" name="subject_id" id="subject_id" required>
                                <option value="">Select a subject</option>
                                <?php foreach ($subjects as $subject): ?>
                                    <option value="<?= (int)$subject['id'] ?>"><?= mtqiEscape($subject['name']) ?></option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label for="topic_id" class="form-label fw-bold">Topic (optional)</label>
                            <select class="form-select" name="topic_id" id="topic_id">
                                <option value="">No topic</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="category_id" class="form-label fw-bold">Exam Category (optional)</label>
                            <select class="form-select" name="category_id" id="category_id">
                                <option value="">No category</option>
                                <?php foreach ($categories as $category): ?>
                                    <option value="<?= (int)$category['id'] ?>"><?= mtqiEscape($category['name']) ?></option>
                                <?php endforeach; ?>
                            </select>
                            <small class="text-muted">Stored with import history; the question schema has no category field.</small>
                        </div>
                        <div class="col-md-4">
                            <label for="difficulty" class="form-label fw-bold">Difficulty *</label>
                            <select class="form-select" name="difficulty" id="difficulty" required>
                                <option value="Easy">Easy</option>
                                <option value="Medium" selected>Medium</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="question_status" class="form-label fw-bold">Question Status *</label>
                            <select class="form-select" name="question_status" id="question_status" required>
                                <option value="active" selected>Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    </div>
                    <hr class="my-4">
                    <h5 class="fw-bold mb-3">D. Upload CSV</h5>
                    <label for="csv_file" class="form-label fw-bold">Questions CSV file *</label>
                    <input class="form-control" type="file" name="csv_file" id="csv_file" accept=".csv,text/csv" required>
                    <div class="form-text">UTF-8 CSV only; maximum 10 MB and 10,000 question rows. At least 1,000 questions per upload are supported.</div>
                    <button class="btn btn-success fw-bold px-4 mt-3" type="submit"><i class="fa-solid fa-magnifying-glass me-1"></i> Upload Questions & Preview</button>
                </form>
            </div>

            <?php if ($preview): $stats = $preview['stats']; ?>
                <div class="card border-0 shadow-sm p-4 mb-4" id="preview">
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <h5 class="fw-bold mb-0">E. Question Preview</h5>
                        <span class="badge bg-secondary"><?= mtqiEscape($preview['file_name']) ?></span>
                    </div>
                    <p class="mb-3">
                        <strong>Subject:</strong> <?= mtqiEscape($preview['settings']['subject_name']) ?>
                        <?php if ($preview['settings']['topic_name']): ?> &middot; <strong>Topic:</strong> <?= mtqiEscape($preview['settings']['topic_name']) ?><?php endif; ?>
                        &middot; <strong>Difficulty:</strong> <?= mtqiEscape($preview['settings']['difficulty']) ?>
                        &middot; <strong>Status:</strong> <?= mtqiEscape(ucfirst($preview['settings']['status'])) ?>
                    </p>
                    <div class="row g-2 mb-4">
                        <div class="col-6 col-md-3"><div class="border rounded p-3"><small>Total questions</small><div class="fs-4 fw-bold"><?= (int)$stats['total'] ?></div></div></div>
                        <div class="col-6 col-md-3"><div class="border rounded p-3"><small>Valid questions</small><div class="fs-4 fw-bold text-success"><?= (int)$stats['valid'] ?></div></div></div>
                        <div class="col-6 col-md-3"><div class="border rounded p-3"><small>Invalid questions</small><div class="fs-4 fw-bold text-danger"><?= (int)$stats['invalid'] ?></div></div></div>
                        <div class="col-6 col-md-3"><div class="border rounded p-3"><small>Duplicates</small><div class="fs-4 fw-bold text-warning"><?= (int)$stats['duplicates'] ?></div></div></div>
                    </div>
                    <?php if ($stats['preview']): ?>
                        <div class="table-responsive mb-3">
                            <table class="table table-sm table-bordered align-middle">
                                <thead class="table-light"><tr><th>CSV row</th><th>Question #</th><th>Question</th><th>Options</th><th>Answer</th><th>Explanation</th></tr></thead>
                                <tbody>
                                <?php foreach ($stats['preview'] as $row): ?>
                                    <tr>
                                        <td><?= (int)$row['row'] ?></td>
                                        <td><?= mtqiEscape($row['question_no']) ?></td>
                                        <td><?= nl2br(mtqiEscape($row['question'])) ?></td>
                                        <td>
                                            A. <?= mtqiEscape($row['option_a']) ?><br>
                                            B. <?= mtqiEscape($row['option_b']) ?><br>
                                            C. <?= mtqiEscape($row['option_c']) ?><br>
                                            D. <?= mtqiEscape($row['option_d']) ?>
                                        </td>
                                        <td><?= mtqiEscape($row['correct_answer']) ?></td>
                                        <td><?= nl2br(mtqiEscape($row['explanation'])) ?></td>
                                    </tr>
                                <?php endforeach; ?>
                                </tbody>
                            </table>
                        </div>
                        <?php if ($stats['valid'] > count($stats['preview'])): ?>
                            <p class="text-muted small">Showing the first <?= count($stats['preview']) ?> valid questions. All rows are validated before import.</p>
                        <?php endif; ?>
                    <?php else: ?>
                        <p class="alert alert-warning">There are no valid, non-duplicate questions to import.</p>
                    <?php endif; ?>

                    <?php if ($stats['errors']): ?>
                        <h6 class="fw-bold mt-4">F. Validation Report (CSV row numbers)</h6>
                        <div class="table-responsive" style="max-height: 360px;">
                            <table class="table table-sm table-striped align-middle">
                                <thead class="table-light sticky-top"><tr><th>Row</th><th>Type</th><th>Details</th></tr></thead>
                                <tbody><?php foreach ($stats['errors'] as $rowError): ?>
                                    <tr><td><?= (int)$rowError['row'] ?></td><td><?= mtqiEscape($rowError['type']) ?></td><td><?= mtqiEscape($rowError['message']) ?></td></tr>
                                <?php endforeach; ?></tbody>
                            </table>
                        </div>
                    <?php endif; ?>

                    <?php if ($stats['valid'] > 0): ?>
                        <form method="post" onsubmit="return confirm('Import all <?= (int)$stats['valid'] ?> valid questions? Invalid and duplicate rows will be skipped.');">
                            <input type="hidden" name="csrf_token" value="<?= mtqiEscape($_SESSION['csrf_token']) ?>">
                            <input type="hidden" name="action" value="import">
                            <input type="hidden" name="import_token" value="<?= mtqiEscape($preview['token']) ?>">
                            <button type="submit" class="btn btn-primary fw-bold"><i class="fa-solid fa-database me-1"></i> G. Import <?= (int)$stats['valid'] ?> Valid Questions</button>
                        </form>
                    <?php endif; ?>
                </div>
            <?php endif; ?>
        </div>

        <div class="col-lg-4">
            <div class="card border-0 shadow-sm p-4 mb-4">
                <h5 class="fw-bold mb-3">A. Download Template</h5>
                <p class="text-muted small">Use the same eight-column CSV for every subject. The UTF-8 BOM helps Microsoft Excel open Unicode and Hindi text correctly.</p>
                <a class="btn btn-outline-success mb-2" href="?download_template=1"><i class="fa-solid fa-download me-1"></i> Download CSV Template</a>
                <a class="btn btn-outline-dark" href="?download_sample=1"><i class="fa-solid fa-file-csv me-1"></i> Download Sample CSV</a>
                <hr>
                <small class="text-muted">Required headers (exact order): <code>question_no,question,option_a,option_b,option_c,option_d,correct_answer,explanation</code></small>
            </div>

            <div class="card border-0 shadow-sm p-4 mb-4">
                <h5 class="fw-bold mb-2">C. AI Question Generation Instructions</h5>
                <p class="small text-muted">Review AI-generated facts and answers yourself. Questions are not automatically fact-checked.</p>
                <textarea class="form-control small mb-2" id="aiPrompt" rows="16" readonly><?= mtqiEscape($aiPrompt) ?></textarea>
                <button class="btn btn-outline-primary" type="button" id="copyPrompt"><i class="fa-regular fa-copy me-1"></i> Copy Prompt</button>
                <div class="small mt-2" id="copyStatus" aria-live="polite"></div>
            </div>

            <div class="card border-0 shadow-sm p-4">
                <h5 class="fw-bold mb-2">Import Rules</h5>
                <ul class="small text-muted ps-3 mb-0">
                    <li>All four options and one A-D answer are required; explanation is optional.</li>
                    <li>Questions are checked for duplicates within this file and the selected subject's bank.</li>
                    <li>Invalid and duplicate rows are never imported.</li>
                    <li>Medium and Hard map to the existing Moderate and Difficult database values.</li>
                    <li>After import, add the questions to a mock test from its Question Bank search.</li>
                    <li>The selected exam category is retained in history because the question table has no category field.</li>
                </ul>
            </div>
        </div>
    </div>

    <div class="card border-0 shadow-sm mt-4" id="history">
        <div class="card-header bg-white p-3"><h5 class="fw-bold mb-0">H. Import History</h5></div>
        <div class="card-body p-0">
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="table-light"><tr><th>Import ID</th><th>Subject / Topic</th><th>File Name</th><th>Total</th><th>Imported</th><th>Failed</th><th>Duplicates</th><th>Admin</th><th>Import Date</th><th>Details</th></tr></thead>
                    <tbody>
                    <?php if (!$historyRows): ?>
                        <tr><td colspan="10" class="text-center text-muted py-4">No imports yet.</td></tr>
                    <?php else: foreach ($historyRows as $history): ?>
                        <tr>
                            <td>#<?= (int)$history['id'] ?></td>
                            <td><?= mtqiEscape($history['subject_name']) ?><?php if ($history['topic_name']): ?><br><small class="text-muted"><?= mtqiEscape($history['topic_name']) ?></small><?php endif; ?></td>
                            <td><?= mtqiEscape($history['file_name']) ?></td>
                            <td><?= (int)$history['total_questions'] ?></td>
                            <td class="text-success fw-bold"><?= (int)$history['imported_questions'] ?></td>
                            <td><?= (int)$history['failed_questions'] ?></td>
                            <td><?= (int)$history['duplicate_questions'] ?></td>
                            <td><?= mtqiEscape($history['admin_name']) ?></td>
                            <td><?= mtqiEscape($history['created_at']) ?></td>
                            <td><a class="btn btn-sm btn-outline-primary" href="?import_id=<?= (int)$history['id'] ?>#history">View</a></td>
                        </tr>
                    <?php endforeach; endif; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <?php if ($historyDetail): $details = json_decode($historyDetail['details_json'], true) ?: []; ?>
        <div class="card border-0 shadow-sm mt-4 p-4">
            <h5 class="fw-bold">Import #<?= (int)$historyDetail['id'] ?> details</h5>
            <p class="mb-2"><strong>File:</strong> <?= mtqiEscape($historyDetail['file_name']) ?> &middot; <strong>Admin:</strong> <?= mtqiEscape($historyDetail['admin_name']) ?> &middot; <strong>Date:</strong> <?= mtqiEscape($historyDetail['created_at']) ?></p>
            <p><strong>Category:</strong> <?= mtqiEscape($historyDetail['exam_category_name'] ?: 'Not selected') ?> &middot; <strong>Difficulty:</strong> <?= mtqiEscape($historyDetail['difficulty_level']) ?> &middot; <strong>Status:</strong> <?= mtqiEscape($historyDetail['question_status']) ?></p>
            <p><strong>Imported question IDs:</strong> <?= mtqiEscape(implode(', ', array_map('intval', $details['imported_question_ids'] ?? []))) ?: 'None' ?></p>
            <?php if (!empty($details['errors'])): ?>
                <h6 class="fw-bold mt-2">Skipped rows</h6>
                <div class="table-responsive" style="max-height: 320px;"><table class="table table-sm table-striped"><thead><tr><th>CSV row</th><th>Type</th><th>Details</th></tr></thead><tbody>
                    <?php foreach ($details['errors'] as $rowError): ?><tr><td><?= (int)$rowError['row'] ?></td><td><?= mtqiEscape($rowError['type']) ?></td><td><?= mtqiEscape($rowError['message']) ?></td></tr><?php endforeach; ?>
                </tbody></table></div>
            <?php else: ?><p class="text-muted mb-0">No invalid or duplicate rows.</p><?php endif; ?>
        </div>
    <?php elseif (isset($_GET['import_id'])): ?>
        <div class="alert alert-warning mt-3">Import history entry not found.</div>
    <?php endif; ?>
</div>
<script>
const importTopics = <?= $topicsJson ?: '[]' ?>;
const subjectSelect = document.getElementById('subject_id');
const topicSelect = document.getElementById('topic_id');
subjectSelect.addEventListener('change', function () {
    topicSelect.innerHTML = '<option value="">No topic</option>';
    importTopics.forEach(function (topic) {
        if (String(topic.subject_id) === subjectSelect.value) {
            const option = document.createElement('option');
            option.value = topic.id;
            option.textContent = topic.name;
            topicSelect.appendChild(option);
        }
    });
});
document.getElementById('copyPrompt').addEventListener('click', async function () {
    const prompt = document.getElementById('aiPrompt').value;
    const status = document.getElementById('copyStatus');
    try {
        await navigator.clipboard.writeText(prompt);
        status.textContent = 'Prompt copied.';
        status.className = 'small mt-2 text-success';
    } catch (error) {
        document.getElementById('aiPrompt').select();
        status.textContent = 'Copy was blocked by the browser. Select and copy the prompt above.';
        status.className = 'small mt-2 text-danger';
    }
});
</script>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
