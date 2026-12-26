# CC AI

A free Windows app that runs AI models on your own PC. It works in your code, runs your website, draws pictures, reads your documents and uses your apps. No account, no usage limit.

**[Download for Windows](https://ccai.cre4am.uk/)** (version 0.1.10)

## Install

Download `CCSetup.exe` and run it. It installs the newest version into the folder you choose, with `Update.exe` and `Uninstall.exe` next to the app. Run it again to update, repair, move or uninstall.

## What you need

| | Needed | Better |
|---|---|---|
| Windows | 10 or 11, 64-bit | 11 |
| Memory (RAM) | 8 GB | 16 GB or more |
| Graphics card | none, it runs on the processor, just slower | 8 GB or more, from NVIDIA, AMD or Intel with a current driver |
| Free disk space | 5 GB | 30 GB for several models |
| Internet | only for downloading | |

The app also needs Microsoft's WebView2. Windows 11 has it already. On Windows 10 it usually comes with Edge; if the app does not open, install the [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) from Microsoft.

## What you install

Just CC AI. It installs for your user only, without administrator rights.

The installer is not signed with a certificate yet, so Windows says it does not know the publisher. Choose **More info**, then **Run anyway**. The download page shows the checksum, to check that your file is the right one.

## What it downloads for you

Only when you ask for it, from GitHub and Hugging Face:

| What | Size |
|---|---|
| The engine that runs models (llama.cpp) | about 30 MB |
| A model, for example Qwen3.5 9B | about 1 to 50 GB, depending on the model |
| Picture making (Stable Diffusion 1.5) | 1.8 GB |
| Voice typing (whisper.cpp) | 160 MB |

## Only if you want these

A plain website (HTML, CSS, JavaScript) runs in CC AI with nothing else installed. Install these only for the matching kind of work:

| Install | For |
|---|---|
| [Python](https://www.python.org/downloads/) | running and testing Python projects |
| [Node.js](https://nodejs.org/) | React, Vite, Next.js and other npm projects |
| [Git](https://git-scm.com/downloads) | the Git panel and GitHub |
| Chrome or Edge | letting the AI search and use websites (Edge comes with Windows) |
| [VS Code](https://code.visualstudio.com/) | the optional CC AI extension |
| Rust, Go, .NET, Java tools | testing projects in those languages |

## What it supports

- **Code**: reads and edits your project files, runs commands, tests its own changes, and every change can be undone.
- **Websites**: runs them inside the app, reads the console and errors, clicks and types on the page, and with a model that can see pictures, looks at it too.
- **Training**: teach a small Qwen3 model your way of answering from your own examples, or make a tiny AI from scratch. It needs an extra download of about 2.4 GB plus the model, and is quick only with an NVIDIA GTX 16 or RTX card (4 GB or more) and an up-to-date driver. Otherwise it runs on the processor.
- **Your browser**: when you turn it on, it can use the page open in your own Edge or Chrome: read it, click, type and drag. It asks first for each site. It can also play chess there against the computer, with a built-in chess helper.
- **Pictures**: draws them on your PC, also straight into your project, for example for a website.
- **Models**: finds what fits your PC, downloads with one click, pause and resume, USB drives. Also models on another PC or an online service.
- **Documents**: PDF, Word, PowerPoint, Excel, web pages and text files.
- **Voice**: talk instead of typing, and have answers read aloud.
- **Phone**: chat with your PC's model from a phone on the same Wi-Fi.
- **Languages**: English, Swedish, Spanish, French, German, Portuguese and Chinese.
- **Safety**: asks before risky steps. "Bypass all" turns the questions off, and the safety rules still hold.

## Updates

CC AI downloads new versions by itself and installs them when you close it. You can switch that off in Settings.

The models belong to their makers and come with their own licences.
