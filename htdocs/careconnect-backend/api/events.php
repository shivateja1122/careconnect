<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'OPTIONS') {
    exit(0);
}

if ($method === 'POST') {
    // Create new event
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input || !isset($input['creatorId']) || !isset($input['title']) || !isset($input['description']) || !isset($input['date'])) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Missing required fields: creatorId, title, description, date'
        ]);
        exit();
    }
    
    try {
        $stmt = $pdo->prepare("INSERT INTO events (creatorId, title, description, date) VALUES (?, ?, ?, ?)");
        $stmt->execute([
            $input['creatorId'],
            $input['title'],
            $input['description'],
            $input['date']
        ]);
        
        $eventId = $pdo->lastInsertId();
        
        echo json_encode([
            'success' => true,
            'message' => 'Event created successfully',
            'data' => ['eventId' => $eventId]
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
    
} elseif ($method === 'GET') {
    // Get all events with creator details
    try {
        $stmt = $pdo->query("
            SELECT e.*, u.name as creatorName, u.location as creatorLocation 
            FROM events e 
            JOIN users u ON e.creatorId = u.userId 
            ORDER BY e.date ASC, e.createdAt DESC
        ");
        $events = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'message' => 'Events fetched successfully',
            'data' => $events
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
    
} elseif ($method === 'POST' && isset($_GET['join'])) {
    // Join an event: POST /events.php?join=1 with { eventId, userId }
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || !isset($input['eventId']) || !isset($input['userId'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Missing required fields: eventId, userId']);
        exit();
    }
    try {
        $stmt = $pdo->prepare("INSERT INTO event_participants (eventId, userId) VALUES (?, ?)");
        $stmt->execute([ $input['eventId'], $input['userId'] ]);
        echo json_encode(['success' => true, 'message' => 'Joined event successfully']);
    } catch (PDOException $e) {
        if ($e->getCode() == 23000) { // duplicate
            echo json_encode(['success' => true, 'message' => 'Already joined']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
        }
    }
} elseif ($method === 'GET' && isset($_GET['participants'])) {
    // List participants: GET /events.php?participants=1&eventId=...
    $eventId = $_GET['eventId'] ?? null;
    if (!$eventId) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Missing eventId']);
        exit();
    }
    try {
        $stmt = $pdo->prepare("SELECT u.userId id, u.name, u.role FROM event_participants ep JOIN users u ON ep.userId = u.userId WHERE ep.eventId = ? ORDER BY ep.joinedAt DESC");
        $stmt->execute([ $eventId ]);
        $participants = $stmt->fetchAll();
        echo json_encode(['success' => true, 'data' => $participants]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
} else {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed'
    ]);
}
?>
