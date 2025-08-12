// Waits for the entire HTML document to be loaded and parsed before running the script.
document.addEventListener('DOMContentLoaded', () => 
{
    // --- Get DOM Elements ---
    const display = document.getElementById('display');
    const buttons = document.querySelectorAll('.btn');
    const clearButton = document.getElementById('btn-clear');
    const equalButton = document.getElementById('btnEquals');
    const errorMessage = document.getElementById('error-message');
    const loader = document.getElementById('loading');

    // --- Calculator State Variables ---
    let currentInput = '0';
    let previousInput = '';
    let operation = null;
    let waitingForSecondOperand = false;
    let justCalculated = false;

    // --- Core Display Function ---
    function updateDisplay()
    {
            display.textContent = currentInput;
    }

    // --- Input Handling Functions ---
    function inputDigit(digit)
    {
        if (justCalculated)
        {
            clear();
            justCalculated = false;
        }
     
        if (waitingForSecondOperand)
        {
            currentInput = digit;
            waitingForSecondOperand = false;
        }
        else
        {
            currentInput = currentInput === '0' ? digit : currentInput + digit;
        }
    }

    // --- Handles the logic when an operator (+, -, *, /) is pressed ---
    function handleOperator(nextOperation)
    {
        if(waitingForSecondOperand)
        {
            operation = nextOperation;
            return;
        }
        if (operation)
        {
            calculate();
        }
        previousInput = currentInput;
        operation = nextOperation;
        waitingForSecondOperand = true;
        justCalculated = false;
    }

    // --- Calculation and Reset Functions ---
    function calculate()
    {
        if((operation === null) || (waitingForSecondOperand))
        {
            return;
        }
        callSoapAPI(operation, previousInput, currentInput);
    }

    // Resets the calculator to its default state.
    function clear()
    {
        currentInput = '0';
        previousInput = '';
        operation  = null;
        waitingForSecondOperand = false;
        justCalculated = false;
        errorMessage.textContent = '';
        updateDisplay();
    }

    // --- Event Listeners ---
    buttons.forEach(button => 
    {
        button.addEventListener('click', (clickInfo) => 
        {
            const {value, op} = clickInfo.target.dataset;
            if(value)
            {
                inputDigit(value);
                updateDisplay();
            }
            if(op)
            {
                handleOperator(op);
            }
        });
    });

    clearButton.addEventListener('click', clear);
    equalButton.addEventListener('click', calculate);

    // --- SOAP API Interaction ---
    function callSoapAPI(op, num1, num2)
    {
        errorMessage.textContent = '';
        if ((op === 'Divide') && (parseInt(num2, 10) === 0))
        {
            errorMessage.textContent = "Error: Cannot divide by zero.";
            currentInput = 'Error';
            updateDisplay();
            justCalculated = true;
            return;
        }

        display.textContent = '';
        loader.style.display = 'block';

        const soapRequest = 
        `<?xml version = "1.0" encoding = "utf-8"?>
        <soap:Envelope xmlns:xsi = "http://www.w3.org/2001/XMLSchema-instance"
            xmlns:xsd = "http://www.w3.org/2001/XMLSchema"
            xmlns:soap = "http://schemas.xmlsoap.org/soap/envelope/">
            <soap:Body>
                <${op} xmlns = "http://tempuri.org/">
                    <intA>${num1}</intA>
                    <intB>${num2}</intB>
                </${op}>
            </soap:Body>
        </soap:Envelope>`;

        fetch("https://proxy.cors.sh/http://www.dneonline.com/calculator.asmx", 
        {
            method: 'POST',
            headers:
            {
                'x-cors-api-key': 'temp_787de2ca4e4883830584ca929a2f3fe3',
                "Content-Type": "text/xml; charset=utf-8",
                "SOAPAction": `http://tempuri.org/${op}`
            },
            body: soapRequest
        })
        .then(res =>
        {
            if(!res.ok)
            {
                throw new Error(`HTTP error! Status:  ${res.status}`);
            }
            return res.text();
        })
        .then(data => 
        {
            loader.style.display = 'none';
            const parser = new DOMParser();
            const XMLdoc = parser.parseFromString(data, "text/xml");
            const resultTag = `${op}Result`;
            const resultElement = XMLdoc.getElementsByTagName(resultTag)[0];
        
            if(resultElement)
            {
                currentInput = resultElement.textContent;
                updateDisplay();
                operation = null;
                waitingForSecondOperand = true;
                justCalculated = true;
            }
            else
            {
                throw new Error("Could not parse API result.");
            }
        })
        .catch(error => 
        {
            loader.style.display = 'none';
            errorMessage.textContent = `Error: ${error.message}`;
            currentInput = 'Error';
            updateDisplay();
            justCalculated = true;
        })
    }
});