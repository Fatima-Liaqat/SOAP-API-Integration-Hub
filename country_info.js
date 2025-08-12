// --- Main Function to Fetch and Display Country Data ---
async function getCountryInfo() 
{
    // --- Get DOM Elements and User Input ---
    const countryNameInput = document.getElementById('countryName');
    const resultDiv = document.getElementById('result');
    let rawCountryName = countryNameInput.value.trim();

    if (!rawCountryName) 
    {
        resultDiv.innerHTML = "<p>Please Enter Country Name</p>";
        return;
    }

    const countryName = rawCountryName.charAt(0).toUpperCase() + rawCountryName.slice(1).toLowerCase();
    resultDiv.innerHTML = `<p>Searching for "${countryName}"...</p>`;


    const apiURL = "https://proxy.cors.sh/http://webservices.oorsprong.org/websamples.countryinfo/CountryInfoService.wso";
    const apiKey = 'temp_787de2ca4e4883830584ca929a2f3fe3';
    const parser = new DOMParser();

    // --- API Call and Error Handling ---
    try 
    {
        // --- First SOAP Request: Get ISO Code ---
        const isoCodeRequest = 
        `<?xml version="1.0" encoding="utf-8"?>
        <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
            <soap:Body>
                <CountryISOCode xmlns="http://www.oorsprong.org/websamples.countryinfo">
                    <sCountryName>${countryName}</sCountryName>
                </CountryISOCode>
            </soap:Body>
        </soap:Envelope>`;

        let isoResponse = await fetch(apiURL, 
        {
            method: 'POST',
            headers: 
            {
                "Content-Type": "text/xml; charset=utf-8",
                'x-cors-api-key': apiKey
            },
            body: isoCodeRequest
        });

        if (!isoResponse.ok) 
        {
            throw new Error(`Network Error on ISO code fetch: ${isoResponse.statusText}`);
        }

        // --- Parse ISO Code Response ---
        let isoText = await isoResponse.text();
        let isoDoc = parser.parseFromString(isoText, "text/xml");
        const countryISOCode = isoDoc.getElementsByTagName('m:CountryISOCodeResult')[0]?.textContent || isoDoc.getElementsByTagName('CountryISOCodeResult')[0]?.textContent;

        // --- ISO Code Validation ---
        if (!countryISOCode || countryISOCode.includes("No country found")) 
        {
            resultDiv.innerHTML = `<p>Could not find information for "${countryName}".</p>`;
            return;
        }

        // --- Second SOAP Request: Get Full Country Info ---
        const fullInfoRequest = 
        `<?xml version="1.0" encoding="utf-8"?>
        <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
            <soap:Body>
                <FullCountryInfo xmlns="http://www.oorsprong.org/websamples.countryinfo">
                    <sCountryISOCode>${countryISOCode}</sCountryISOCode>
                </FullCountryInfo>
            </soap:Body>
        </soap:Envelope>`;

        let fullInfoResponse = await fetch(apiURL, 
        {
            method: "POST",
            headers: 
            {
                "Content-Type": "text/xml; charset=utf-8",
                'x-cors-api-key': apiKey
            },
            body: fullInfoRequest
        });

        if (!fullInfoResponse.ok) 
        {
            throw new Error(`Network error on full info fetch: ${fullInfoResponse.statusText}`);
        }

        // --- Parse and Display Full Info ---
        let fullInfoText = await fullInfoResponse.text();
        let fullInfoDoc = parser.parseFromString(fullInfoText, "text/xml");
        const container = fullInfoDoc.getElementsByTagName('m:FullCountryInfoResult')[0] || fullInfoDoc.getElementsByTagName('FullCountryInfoResult')[0];

        if (container) 
        {
            const capital = container.getElementsByTagName('m:sCapitalCity')[0]?.textContent || container.getElementsByTagName('sCapitalCity')[0]?.textContent;
            const currency = container.getElementsByTagName('m:sCurrencyISOCode')[0]?.textContent || container.getElementsByTagName('sCurrencyISOCode')[0]?.textContent;
            const language = container.querySelector('m\\:tLanguage m\\:sName, tLanguage sName')?.textContent;
            const continentCode = container.getElementsByTagName('m:sContinentCode')[0]?.textContent || container.getElementsByTagName('sContinentCode')[0]?.textContent;
            const phoneCode = container.getElementsByTagName('m:sPhoneCode')[0]?.textContent || container.getElementsByTagName('sPhoneCode')[0]?.textContent;
            let finalFlagUrl;
            const originalFlagUrl = container.getElementsByTagName('m:sCountryFlag')[0]?.textContent || container.getElementsByTagName('sCountryFlag')[0]?.textContent;
            
            if (window.location.protocol === 'https:') 
            {
                const cleanUrl = originalFlagUrl.replace('http://', '');
                finalFlagUrl = `https://proxy.cors.sh/${cleanUrl}`;
            }
            else 
            {
                finalFlagUrl = originalFlagUrl;
            }

            resultDiv.innerHTML = `
            <img src="${finalFlagUrl}" alt="Flag of ${countryName}">
            <h3>${countryName}</h3>
            <div id="result_info">
                <p><strong>Capital:</strong> ${capital}</p>
                <p><strong>Currency:</strong> ${currency}</p>
                <p><strong>Language:</strong> ${language}</p>
                <p><strong>Continent Code:</strong> ${continentCode}</p>
                <p><strong>Phone Code:</strong> +${phoneCode}</p>
                <p><strong>ISO Code:</strong> ${countryISOCode}</p>
            </div>`;
        } 
        else 
        {
            resultDiv.innerHTML = `<p>Could not retrieve full details for ${countryISOCode}.</p>`;
        }
    } 
    catch (error) 
    {
        // --- Error Handling ---
        console.error("An error occurred", error);
        resultDiv.innerHTML = `<p><b>Failed to fetch data. The API or proxy may be down.</b></p>`;
    }
}
