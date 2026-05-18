const statusDisplay = document.getElementById('status');
const boardElement = document.getElementById('board');
const restartBtn = document.getElementById('restart-btn');

let chess = new Chess();
let selectedSquare = null;
let validMoves = [];

const pieceUnicode = {
    p: '♙', r: '♖', n: '♘', b: '♗', q: '♕', k: '♔',
    P: '♟', R: '♜', N: '♞', B: '♝', Q: '♛', K: '♚'
};

function renderBoard() {
    boardElement.innerHTML = '';
    const board = chess.board();

    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            const square = document.createElement('div');
            const squareName = String.fromCharCode(97 + j) + (8 - i);
            square.dataset.square = squareName;
            square.classList.add('square', (i + j) % 2 === 0 ? 'light' : 'dark');

            const piece = board[i][j];
            if (piece) {
                const pieceElement = document.createElement('span');
                pieceElement.classList.add('piece');
                pieceElement.textContent = pieceUnicode[piece.color === 'w' ? piece.type : piece.type.toUpperCase()];
                square.appendChild(pieceElement);
            }

            boardElement.appendChild(square);
        }
    }

    updateStatus();
    highlightValidMoves();
}

function updateStatus() {
    let status = '';
    const turn = chess.turn() === 'w' ? 'White' : 'Black';

    if (chess.in_checkmate()) {
        status = `Checkmate! ${turn === 'White' ? 'Black' : 'White'} wins.`;
    } else if (chess.in_draw()) {
        status = 'Draw!';
    } else {
        status = `${turn}'s turn`;
        if (chess.in_check()) {
            status += ' - Check!';
        }
    }
    statusDisplay.textContent = status;
}

function highlightValidMoves() {
    document.querySelectorAll('.square').forEach(sq => {
        sq.classList.remove('selected', 'valid-move');
    });

    if (selectedSquare) {
        document.querySelector(`[data-square="${selectedSquare}"]`).classList.add('selected');
    }

    validMoves.forEach(move => {
        document.querySelector(`[data-square="${move.to}"]`).classList.add('valid-move');
    });
}

boardElement.addEventListener('click', (e) => {
    if (chess.game_over()) return;

    const squareElement = e.target.closest('.square');
    if (!squareElement) return;

    const clickedSquare = squareElement.dataset.square;

    if (selectedSquare) {
        const move = validMoves.find(m => m.to === clickedSquare);
        if (move) {
            chess.move(move);
            selectedSquare = null;
            validMoves = [];
            renderBoard();
        } else {
            // Clicked another square, maybe select that piece instead
            selectedSquare = null;
            validMoves = [];
            handleSquareClick(clickedSquare);
        }
    } else {
        handleSquareClick(clickedSquare);
    }
});

function handleSquareClick(square) {
    const piece = chess.get(square);
    if (piece && piece.color === chess.turn()) {
        selectedSquare = square;
        validMoves = chess.moves({ square: square, verbose: true });
    } else {
        selectedSquare = null;
        validMoves = [];
    }
    renderBoard();
}

function handleRestartGame() {
    chess = new Chess();
    selectedSquare = null;
    validMoves = [];
    renderBoard();
}

restartBtn.addEventListener('click', handleRestartGame);

// Initial render
renderBoard();
