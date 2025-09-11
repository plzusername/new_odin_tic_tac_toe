const delay = ms => new Promise(res => setTimeout(res, ms));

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
            if(board[i] == board[i + 3] && board[i + 3] == board[i + 6] && board[i]) return board[i]
            if(board[(i * 3)] == board[(i * 3) + 1] && board[(i * 3) + 1] == board[(i * 3) + 2] && board[i * 3]) return board[i * 3]
        }

        if(!board.includes(null)) return 'draw'
        if(board.includes(null)) return 'ongoing'
    }

    const positionEmpty = position =>{
        return !board[position]
    }

    return {
        'getBoard': getBoard,
        'clearBoard': clearBoard,
        'placeMarker': placeMarker,
        'getBoardState': getBoardState,
        'positionEmpty': positionEmpty
    }
})()

const player = function(name, marker){
    let playerName = name
    const getName = () => playerName
    const setName = (newName) => playerName = newName
    const getMarker = () => marker

    const placeMarker = position => {
        gameBoard.placeMarker(position, marker)
    }

    return {'getName': getName,
            'getMarker': getMarker,
            'placeMarker': placeMarker,
            'setName' : setName,
        }
}

const player1 = player('', 'x')
const player2 = player('Sosij', 'o')

const players = {
    player1,
    player2,
}

const gameState = (function (players){
    let currentPlayer = players.player1
    let xScore = 0;
    let oScore = 0;
    let rounds = 0;
    let currentWinner;
    
    function togglePlayer(){
        currentPlayer = currentPlayer == players.player1 ? players.player2 : players.player1
    }

    function playTurn(position){
        if(!gameBoard.positionEmpty(position)) return;

        currentPlayer.placeMarker(position)

        const boardState = gameBoard.getBoardState()
        togglePlayer()
        
        if(boardState != 'ongoing'){
            if(boardState === 'x' || boardState === 'o'){
                currentWinner = players.player1.getMarker() == boardState ? players.player1 : player2
                xScore += currentWinner.getMarker() == 'x' ? 1 : 0
                oScore += currentWinner.getMarker() == 'o' ? 1 : 0
            }
            rounds += 1
            gameBoard.clearBoard()
        }

        if(xScore == 3 || oScore == 3){
            oScore = 0
            xScore = 0
            rounds = 0
            togglePlayer()
            return 'Victory'
        }
        return boardState
    }

    const getcurrentWinner = () => currentWinner
    const getxScore = () => xScore
    const getoscore = () => oScore
    const getrounds = () => rounds

    return {'playTurn': playTurn, getcurrentWinner, getxScore, getoscore, getrounds, }
})(players)

const DOMmethods = (function(){
    const gridContainer = document.querySelector('.grid-container')
    const startButton = document.querySelector('.name-button')
    const messageContainer = document.querySelector('.message-container')

    function createElement(tag, attributes, textcontent, children){
        const element = document.createElement(tag)

        for(const attribute in attributes){
            element.setAttribute(attribute, attributes[attribute])
        }

        element.innerText = textcontent

        children.forEach(child => {
            element.appendChild(child)
        });

        return element
    }

    function attachMethods(){
        startButton.addEventListener('click', gameInterface.startGame)

    }

    function attachGridMethod(square){
        square.addEventListener('click', ()=>{
            gameInterface.clickCell(event)
        })
    }

    function deActivateSection(section){
        section.classList.remove('active')
    }

    function activateSection(section){
        section.classList.add('active')
    }

    function renderGrid(grid){
        gridContainer.replaceChildren()

        grid.forEach((cell, id) => {
            const cellElement = createElement('div', {class:`grid-cell ${cell ? cell : ''}`, id:id}, cell ? cell : '', [])
            gridContainer.appendChild(cellElement)
            attachGridMethod(cellElement)
        })
    }

    function renderScores(){
        const player1Name = document.querySelector('.player-1-name')
        const player1Score = document.querySelector('.player-1-score')
        const player2Name = document.querySelector('.player-2-name')
        const player2Score = document.querySelector('.player-2-score')

        player1Name.innerText = player1.getName()
        player1Score.innerText = gameState.getxScore()
        player2Name.innerText = player2.getName()
        player2Score.innerText = gameState.getoscore()
    }

    async function displayMessages(message1, message2){
        const messageElement1 = createElement('p', {class:'message-1'}, '', [])
        const messageElement2 = createElement('p', {class:'message-2'}, '', [])

        activateSection(messageContainer)
        await delay(1000)
        messageContainer.appendChild(messageElement1)
        messageElement1.innerText = message1
        await delay(2500)
        messageContainer.appendChild(messageElement2)
        messageElement2.innerText = message2
        await delay(1000)
        deActivateSection(messageContainer)
        await delay(1000)
        messageContainer.replaceChildren()
    }

    return {
        'displayMessages':displayMessages,
        'attachMethods': attachMethods,
        'deActivateSection': deActivateSection,
        'activateSection': activateSection,
        'renderGrid': renderGrid,
        'renderScores': renderScores,
    }
}
)()


const gameInterface = (function (){

    function startGame(){
        const input = document.querySelector('input')
        const inputName = input.value
        const introSection = document.querySelector('.intro-section')
        const gameSection = document.querySelector('.game-section')

        if(inputName.length == 0) return;

        players.player1.setName(inputName)
        input.value = ''

        DOMmethods.renderScores()

        // DOMmethods.displayMessages('Are you ready ' + inputName + '?', 'You play as sosij as well')

        DOMmethods.deActivateSection(introSection)
        DOMmethods.activateSection(gameSection)

    }

    function clickCell(event){
        const boardState = gameState.playTurn(+event.target.id)
        const gridContainer = document.querySelector('.game-section')
        const introSection = document.querySelector('.intro-section')

        if(boardState === undefined) return;

        if(boardState === 'Victory'){
            DOMmethods.displayMessages(`${gameState.getcurrentWinner().getName()} Wins the game`, `Thanks for playing!`)
            DOMmethods.deActivateSection(gridContainer)
            DOMmethods.activateSection(introSection)
            
        }
        if(boardState != 'ongoing' && boardState !='draw' && boardState != 'Victory'){
            DOMmethods.displayMessages(`${gameState.getcurrentWinner().getName()} Takes Round #${gameState.getrounds()}`, `${player1 == gameState.getcurrentWinner() ? player2.getName() : player1.getName()} begins Round ${gameState.getrounds() + 1}`)
        }
        if(boardState == 'draw'){
            DOMmethods.displayMessages(`It's a tie`, `Repeating Round #${gameState.getrounds() }`)
        }
        DOMmethods.renderScores()
        DOMmethods.renderGrid(gameBoard.getBoard())
    }

    return {
        'startGame': startGame,
        'clickCell': clickCell
    }
})()

DOMmethods.renderGrid(gameBoard.getBoard())
DOMmethods.attachMethods()