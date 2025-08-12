// --- "To Fahrenheit" Button Handler ---
function ToFahrenheit() 
{
    const temperatureInput = document.getElementById('temprature');
    const resultDiv = document.getElementById('temprature_result');
    const tempValue = temperatureInput.value; 

    if (tempValue === "") 
    {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `<p>Please enter a temperature.</p>`;
        return;
    }
    callSoapAPI('CelsiusToFahrenheit', 'Celsius', tempValue, '°F');
}

// --- "To Celsius" Button Handler ---
function ToCelsius() 
{
    const temperatureInput = document.getElementById('temprature');
    const resultDiv = document.getElementById('temprature_result');
    const tempValue = temperatureInput.value; 
    
    if (tempValue === "") 
    {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `<p>Please enter a temperature.</p>`;
        return;
    }
    callSoapAPI('FahrenheitToCelsius', 'Fahrenheit', tempValue, '°C');
}

// --- Core SOAP API Function ---
function callSoapAPI(operation, paramName, tempValue, unit) 
{
    // --- Initial Setup ---
    const resultDiv = document.getElementById('temprature_result');
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = 'Converting...'; 

    // --- SOAP Request Construction ---
    const soapRequest =
    `<?xml version="1.0" encoding="utf-8"?>
        <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
            <soap:Body>
                <${operation} xmlns="https://www.w3schools.com/xml/">
                    <${paramName}>${tempValue}</${paramName}>
                </${operation}>
            </soap:Body>
        </soap:Envelope>`;

    // --- API Fetch Call ---
    fetch("https://proxy.cors.sh/https://www.w3schools.com/xml/tempconvert.asmx", 
    {
        method: 'POST',
        headers: 
        {
                'x-cors-api-key': 'temp_787de2ca4e4883830584ca929a2f3fe3',
                "Content-Type": "text/xml; charset = utf-8",
                "SOAPAction": `https://www.w3schools.com/xml/${operation}`
        },
        body: soapRequest
    })
    .then(res => 
    {
        if (!res.ok) 
        {
            throw new Error(`HTTP error! Status: ${res.status}`);
        }
        return res.text(); 
    })
    .then(data => 
    {
        // --- Success Handling ---
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(data, "text/xml");
                
        const resultTagName = `${operation}Result`;
        const convertedTemp = xmlDoc.getElementsByTagName(resultTagName)[0]?.textContent;

        if (convertedTemp) 
        {
            resultDiv.style.display = 'block';
            resultDiv.innerHTML = `${convertedTemp}${unit}`;
        } 
        else 
        {
            throw new Error("Could not parse the temperature from the response.");
        }
    })
    .catch(error => 
    {
        // --- Error Handling ---
        console.error('Fetch Error:', error);
        resultDiv.innerHTML = `<p>Error: Could not fetch data.</p>`;
    });
}