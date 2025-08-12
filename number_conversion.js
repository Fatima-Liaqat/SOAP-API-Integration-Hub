// --- "To Words" Button Handler ---
function NumberToWords() 
{
    const number_input = document.getElementById('number_input').value.trim();
    const resultDiv = document.getElementById('conversion_result');

    if (number_input === '') 
    {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = "<p>Please enter a number</p>";
        return;
    }
    callSoapAPI('NumberToWords', 'ubiNum', number_input);
}

// --- "To Dollars" Button Handler ---
function NumberToDollars() 
{
    const number_input = document.getElementById('number_input').value.trim();
    const resultDiv = document.getElementById('conversion_result');
    
    if (number_input === '') 
    {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = "<p>Please enter a number</p>";
        return;
    }
    callSoapAPI('NumberToDollars', 'dNum', number_input);
}

// --- Core SOAP API Function ---
function callSoapAPI(op, param, input) 
{
    // --- Initial Setup ---
    const resultDiv = document.getElementById('conversion_result');
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = 'Converting...';

    // --- SOAP Request Construction ---
    const soapRequest =
        `<?xml version="1.0" encoding="utf-8"?>
        <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
            <soap:Body>
                <${op} xmlns="http://www.dataaccess.com/webservicesserver/">
                    <${param}>${input}</${param}>
                </${op}>
            </soap:Body>
        </soap:Envelope>`;

    // --- API Fetch Call ---
    fetch("https://proxy.cors.sh/https://www.dataaccess.com/webservicesserver/numberconversion.wso", 
    {
        method: 'POST',
        headers: 
        {
            'x-cors-api-key': 'temp_787de2ca4e4883830584ca929a2f3fe3',
            "Content-Type": "text/xml; charset=utf-8",
            "SOAPAction": `http://www.dataaccess.com/webservicesserver/${op}`
        },
        body: soapRequest
    })
    .then(res => 
    {
        if (!res.ok) 
        {
            throw new Error(`Network response was not ok. Status: ${res.status}`);
        }
        return res.text();
    })
    .then(data => 
    {
        // --- Success Handling ---
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(data, "text/xml");

        const resultNode = xmlDoc.getElementsByTagName(`${op}Result`)[0] || xmlDoc.getElementsByTagName(`m:${op}Result`)[0];

        if (resultNode) 
        {
            const rawText = resultNode.textContent.trim();
            const formattedText = rawText.charAt(0).toUpperCase() + rawText.slice(1).toLowerCase();
            resultDiv.innerHTML = `<p>${formattedText}</p>`;
        } 
        else 
        {
            console.error("RAW RESPONSE:", data);
            throw new Error("Parsing error: Expected result tag not found.");
        }
    })
    .catch(error => 
    {
        // --- Error Handling ---
        console.error('Fetch Error:', error);
        resultDiv.innerHTML = `<p><b>Error:</b> ${error.message}</p>`;
    });
}