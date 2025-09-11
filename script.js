const gameBoard = (function (){
    let board = [
        null, null, null,
        null, null, null,
        null, null, null,
    ]

    const getBoard = () => board
    const clearBoard = () => board = board.map(cell => null)

    const placeMarker = (position, marker) => {
        board[position] = marker
    }

    const getBoardState = () => {
        if(board[0] == board[1] && board[1] == board[2] && board[0]) return board[0]
        if(board[2] == board[4] && board[4] == board[6] && board[2]) return board[2]

        for (let i = 0; i < 3; i++) {
            if(board[i] == board[i + 3] & board[i + 3] == board[i + 6] && board[i]) return board[i]
            if(board[(i * 3)] == board[(i * 3) + 1] & board[(i * 3) + 1] == board[(i * 3) + 2] && board[i * 3]) return board[i * 3]
        }

        if(!board.includes(null)) return 'draw'
        if(board.includes(null)) return 'ongoing'
    }

    return {
        'getBoard': getBoard,
        'clearBoard': clearBoard,
        'placeMarker': placeMarker,
        'getBoardState': getBoardState,
    }
})()

const player = function(name, marker){
    const getName = () => name
    const getMarker = () => marker

    const placeMarker = position => {
        gameBoard.placeMarker(position, marker)
    }

    return {'getName': getName,
            'getMarker': getMarker,
            'placeMarker': placeMarker,
        }
}

const player1 = player('', 'x')
const player2 = player('Maynard', 'o')

const players = {
        player1,
        player2,
        'currentPlayer': player1,
        'togglePlayer': function(){
            this.currentPlayer = this.currentPlayer == player1 ? player2 : player1
            return this.currentPlayer
}}

const gameState = (function (players){

    function playTurn(position){
        players.currentPlayer.placeMarker(position)
        players.togglePlayer()
        if(gameBoard.getBoardState() != 'ongoing'){
            gameBoard.clearBoard()
        }
    }

    return {'playTurn': playTurn}
})(players)
